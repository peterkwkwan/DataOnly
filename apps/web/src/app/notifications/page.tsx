"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useAuth } from "@/context/auth-context";
import { formatClientError } from "@/lib/errors";
import { createBrowserSupabaseClient, isSupabaseConfigured } from "@/lib/supabase/client";

type NotificationRow = {
  id: string;
  title: string;
  body: string;
  href: string;
  read_at: string | null;
  created_at: string;
};

function shortAgo(iso: string): string {
  const seconds = Math.round((Date.now() - new Date(iso).getTime()) / 1000);
  if (!Number.isFinite(seconds) || seconds < 45) return "Just now";
  if (seconds < 3600) return `${Math.round(seconds / 60)}m ago`;
  if (seconds < 86400) return `${Math.round(seconds / 3600)}h ago`;
  return `${Math.round(seconds / 86400)}d ago`;
}

function metaLine(row: NotificationRow): string {
  const when = shortAgo(row.created_at);
  const body = row.body.trim();
  return body ? `${body} · ${when}` : when;
}

export default function NotificationsPage() {
  const { user, loading } = useAuth();
  const [rows, setRows] = useState<NotificationRow[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (loading) return;
    if (!user || !isSupabaseConfigured()) {
      setRows([]);
      setError(null);
      setReady(true);
      return;
    }

    let cancelled = false;

    async function load() {
      try {
        const supabase = createBrowserSupabaseClient();
        const { data, error: loadError } = await supabase
          .from("notifications")
          .select("id, title, body, href, read_at, created_at")
          .order("created_at", { ascending: false })
          .limit(50);
        if (cancelled) return;
        if (loadError) {
          setRows([]);
          setError(formatClientError(loadError, "Couldn't load notifications"));
          setReady(true);
          return;
        }
        setRows((data ?? []) as NotificationRow[]);
        setError(null);
        const readAt = new Date().toISOString();
        await supabase.from("notifications").update({ read_at: readAt }).is("read_at", null);
        if (cancelled) return;
        setRows((current) => current.map((row) => ({ ...row, read_at: row.read_at ?? readAt })));
      } catch (err) {
        if (cancelled) return;
        setRows([]);
        setError(formatClientError(err, "Couldn't load notifications"));
      } finally {
        if (!cancelled) setReady(true);
      }
    }

    void load();
    return () => {
      cancelled = true;
    };
  }, [user, loading]);

  if (loading || !ready) {
    return (
      <section className="page-view">
        <p className="empty-hint">Loading notifications…</p>
      </section>
    );
  }

  if (!user) {
    return (
      <section className="page-view">
        <div className="page-intro">
          <h1>Sign in required</h1>
          <p>Notifications need an account.</p>
          <Link className="primary-button" href="/auth/sign-in?next=/notifications">
            Sign in
          </Link>
        </div>
      </section>
    );
  }

  return (
    <section className="page-view notifications-page">
      <div className="page-intro">
        <span className="kicker">Inbox</span>
        <h1>Notifications</h1>
        <p>Recent activity on your account.</p>
      </div>
      {error ? <p className="form-error">{error}</p> : null}
      {!error && rows.length === 0 ? <p className="empty-hint">No notifications yet.</p> : null}
      {rows.length > 0 ? (
        <div className="notifications-page-list">
          {rows.map((row) => (
            <Link key={row.id} href={row.href} className="notification-page-row">
              {row.read_at == null ? (
                <span className="notification-dot" aria-hidden="true" />
              ) : (
                <span className="notification-dot-spacer" aria-hidden="true" />
              )}
              <span className="notification-copy">
                <span>{row.title}</span>
                <span className="notification-meta">{metaLine(row)}</span>
              </span>
            </Link>
          ))}
        </div>
      ) : null}
    </section>
  );
}
