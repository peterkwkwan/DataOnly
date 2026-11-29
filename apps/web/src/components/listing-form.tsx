"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  FormEvent,
  KeyboardEvent,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from "react";
import type { Category, Datacut, LicenseTemplate, ListingStatus } from "@dataonly/core";
import { licenseBlurb } from "@dataonly/core";
import { Icon } from "@/components/icons";
import { MenuSelect } from "@/components/menu-select";
import {
  isCreatorConnectReady,
  PUBLISH_REQUIRES_PAYOUTS,
} from "@/lib/stripe/connect-ready";
import { formatClientError } from "@/lib/errors";
import { buildDatacutObjectPath, DATACUT_STORAGE_BUCKET, sanitizeFileName } from "@/lib/storage";
import { createBrowserSupabaseClient } from "@/lib/supabase/client";

const LICENSE_OPTIONS: { value: LicenseTemplate; label: string }[] = [
  { value: "personal", label: "Personal Use" },
  { value: "commercial", label: "Commercial Use" },
];

const STATUS_OPTIONS: { value: ListingStatus; label: string }[] = [
  { value: "draft", label: "Draft" },
  { value: "published", label: "Published" },
  { value: "unpublished", label: "Unpublished (moderation)" },
];

const PAYOUTS_HREF = "/account?tab=payment";

/** Approved formats; labels match existing `datacuts.format` text values. */
export const FORMAT_OPTIONS = [
  "CSV",
  "Parquet",
  "JSON",
  "JSONL",
  "XLSX",
  "TSV",
  "PDF",
  "DOCX",
  "ZIP",
] as const;

export type FormatOption = (typeof FORMAT_OPTIONS)[number];

type Props = {
  creatorId: string;
  categories: Category[];
  initial?: Datacut | null;
};

function slugify(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 72);
}

function normalizeFormat(value: string | undefined | null): FormatOption {
  if (!value) return "CSV";
  const match = FORMAT_OPTIONS.find((option) => option.toLowerCase() === value.trim().toLowerCase());
  return match ?? "CSV";
}

export function ListingForm({ creatorId, categories, initial }: Props) {
  const router = useRouter();
  const [title, setTitle] = useState(initial?.title ?? "");
  const [slug, setSlug] = useState(initial?.slug ?? "");
  const [categoryId, setCategoryId] = useState(initial?.categoryId ?? categories[0]?.id ?? "");
  const [price, setPrice] = useState(String(initial?.price ?? 49));
  const [size, setSize] = useState(initial?.size ?? "1 GB");
  const [records, setRecords] = useState(initial?.records ?? "10K");
  const [format, setFormat] = useState<FormatOption>(() => normalizeFormat(initial?.format));
  const [license, setLicense] = useState<LicenseTemplate>(initial?.license ?? "personal");
  const [description, setDescription] = useState(initial?.description ?? "");
  const [status, setStatus] = useState<ListingStatus>(initial?.status ?? "draft");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [attachedName, setAttachedName] = useState(initial?.fileName ?? null);
  const [sampleFile, setSampleFile] = useState<File | null>(null);
  const [attachedSampleName, setAttachedSampleName] = useState(initial?.sampleFileName ?? null);
  const [formatOpen, setFormatOpen] = useState(false);
  const [activeOption, setActiveOption] = useState(() =>
    Math.max(0, FORMAT_OPTIONS.indexOf(normalizeFormat(initial?.format))),
  );
  const [connectReady, setConnectReady] = useState<boolean | null>(null);
  const formatFieldId = useId();
  const formatListboxId = `${formatFieldId}-listbox`;
  const formatRef = useRef<HTMLDivElement>(null);

  const blurb = useMemo(() => licenseBlurb(license), [license]);

  const statusOptions = useMemo(() => {
    if (connectReady !== false) return STATUS_OPTIONS;
    return STATUS_OPTIONS.filter((option) => option.value !== "published");
  }, [connectReady]);

  const canSave = useMemo(() => {
    const priceNum = Number(price);
    return (
      title.trim().length > 0 &&
      (slug.trim() || slugify(title)).length > 0 &&
      categoryId.trim().length > 0 &&
      price.trim().length > 0 &&
      Number.isFinite(priceNum) &&
      priceNum >= 0 &&
      Boolean(format) &&
      Boolean(license) &&
      description.trim().length > 0 &&
      Boolean(status) &&
      (status !== "published" || connectReady === true)
    );
  }, [title, slug, categoryId, price, format, license, description, status, connectReady]);

  useEffect(() => {
    let cancelled = false;
    async function loadConnect() {
      try {
        const res = await fetch("/api/stripe/connect/status");
        const data = (await res.json()) as {
          accountId?: string | null;
          chargesEnabled?: boolean;
          error?: string;
        };
        if (!res.ok) throw new Error(data.error ?? "Failed to load payout status");
        if (cancelled) return;
        const ready = isCreatorConnectReady(data.accountId, data.chargesEnabled);
        setConnectReady(ready);
        if (!ready) {
          setStatus((current) => (current === "published" ? "draft" : current));
        }
      } catch {
        if (!cancelled) setConnectReady(false);
      }
    }
    void loadConnect();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!formatOpen) return;
    function onPointerDown(event: MouseEvent) {
      if (!formatRef.current?.contains(event.target as Node)) {
        setFormatOpen(false);
      }
    }
    function onDocumentKeyDown(event: globalThis.KeyboardEvent) {
      if (event.key === "Escape") setFormatOpen(false);
    }
    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onDocumentKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onDocumentKeyDown);
    };
  }, [formatOpen]);

  function onFormatKeyDown(event: KeyboardEvent<HTMLButtonElement>) {
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      if (!formatOpen) {
        setFormatOpen(true);
        setActiveOption(Math.max(0, FORMAT_OPTIONS.indexOf(format)));
        return;
      }
      setActiveOption((current) => {
        const delta = event.key === "ArrowDown" ? 1 : -1;
        return (current + delta + FORMAT_OPTIONS.length) % FORMAT_OPTIONS.length;
      });
      return;
    }
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      if (!formatOpen) {
        setFormatOpen(true);
        setActiveOption(Math.max(0, FORMAT_OPTIONS.indexOf(format)));
        return;
      }
      const option = FORMAT_OPTIONS[activeOption];
      if (option) {
        setFormat(option);
        setFormatOpen(false);
      }
      return;
    }
    if (event.key === "Escape" && formatOpen) {
      event.preventDefault();
      setFormatOpen(false);
    }
  }

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    if (!canSave || busy) return;
    if (status === "published" && connectReady !== true) {
      setError(PUBLISH_REQUIRES_PAYOUTS);
      return;
    }
    setBusy(true);
    setError(null);
    try {
      const supabase = createBrowserSupabaseClient();
      const payload = {
        id: initial?.id,
        title: title.trim(),
        slug: (slug || slugify(title)).trim(),
        creator_id: creatorId,
        category_id: categoryId,
        price: Number(price) || 0,
        size: size.trim(),
        records: records.trim(),
        format,
        license,
        description: description.trim(),
        status,
        accent: initial?.accent ?? "#c6ff4a",
        art: initial?.art ?? "data",
        updated_label: `Updated ${new Date().toLocaleDateString()}`,
      };

      const saveRes = await fetch("/api/listings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const saveData = (await saveRes.json()) as {
        id?: number;
        error?: string;
        code?: string;
      };
      if (!saveRes.ok) {
        if (saveData.code === "connect_not_ready") {
          setConnectReady(false);
          setStatus("draft");
        }
        throw new Error(saveData.error ?? "Save failed");
      }

      const datacutId = saveData.id ?? initial?.id;

      if (file && datacutId) {
        const objectPath = buildDatacutObjectPath(creatorId, datacutId, file.name);
        const { error: uploadError } = await supabase.storage
          .from(DATACUT_STORAGE_BUCKET)
          .upload(objectPath, file, { upsert: true, contentType: file.type || undefined });
        if (uploadError) throw uploadError;

        const fileName = sanitizeFileName(file.name);
        const { error: pathError } = await supabase
          .from("datacuts")
          .update({
            storage_path: objectPath,
            file_name: fileName,
            updated_at: new Date().toISOString(),
          })
          .eq("id", datacutId);
        if (pathError) throw pathError;
        setAttachedName(fileName);
      }

      if (sampleFile && datacutId) {
        const objectPath = buildDatacutObjectPath(creatorId, datacutId, sampleFile.name, {
          sample: true,
        });
        const { error: uploadError } = await supabase.storage
          .from(DATACUT_STORAGE_BUCKET)
          .upload(objectPath, sampleFile, { upsert: true, contentType: sampleFile.type || undefined });
        if (uploadError) throw uploadError;

        const sampleFileName = sanitizeFileName(sampleFile.name);
        const { error: pathError } = await supabase
          .from("datacuts")
          .update({
            sample_storage_path: objectPath,
            sample_file_name: sampleFileName,
            updated_at: new Date().toISOString(),
          })
          .eq("id", datacutId);
        if (pathError) throw pathError;
        setAttachedSampleName(sampleFileName);
      }

      router.push("/dashboard");
      router.refresh();
    } catch (err) {
      setError(formatClientError(err, "Save failed"));
    } finally {
      setBusy(false);
    }
  }

  return (
    <form className="auth-card listing-form" onSubmit={onSubmit}>
      <label>
        Title *
        <input
          required
          value={title}
          onChange={(e) => {
            setTitle(e.target.value);
            if (!initial) setSlug(slugify(e.target.value));
          }}
        />
      </label>
      <label>
        Slug *
        <input required value={slug} onChange={(e) => setSlug(slugify(e.target.value))} />
      </label>
      <MenuSelect
        label="Category *"
        value={categoryId}
        options={categories.map((c) => ({ value: c.id, label: c.name }))}
        onChange={setCategoryId}
      />
      <div className="form-grid">
        <label>
          Price (USD) *
          <input type="number" min={0} step="1" required value={price} onChange={(e) => setPrice(e.target.value)} />
        </label>
        <div className="industry-field" ref={formatRef}>
          <span className="industry-field-label" id={formatFieldId}>
            Format *
          </span>
          <button
            type="button"
            className={`industry-select-trigger${formatOpen ? " is-open" : ""}`}
            aria-haspopup="listbox"
            aria-expanded={formatOpen}
            aria-controls={formatListboxId}
            aria-labelledby={formatFieldId}
            onClick={() => {
              setFormatOpen((open) => {
                if (!open) setActiveOption(Math.max(0, FORMAT_OPTIONS.indexOf(format)));
                return !open;
              });
            }}
            onKeyDown={onFormatKeyDown}
          >
            <span>{format}</span>
            <Icon name="chevron" size={18} />
          </button>
          {formatOpen ? (
            <ul
              id={formatListboxId}
              className="industry-select-menu"
              role="listbox"
              aria-labelledby={formatFieldId}
            >
              {FORMAT_OPTIONS.map((option, index) => {
                const selected = option === format;
                const active = index === activeOption;
                return (
                  <li key={option} role="presentation">
                    <button
                      type="button"
                      role="option"
                      aria-selected={selected}
                      className={`industry-select-option${selected ? " is-selected" : ""}${active ? " is-active" : ""}`}
                      onMouseEnter={() => setActiveOption(index)}
                      onClick={() => {
                        setFormat(option);
                        setFormatOpen(false);
                      }}
                    >
                      <span>{option}</span>
                      {selected ? (
                        <span className="industry-select-check" aria-hidden="true">
                          ✓
                        </span>
                      ) : null}
                    </button>
                  </li>
                );
              })}
            </ul>
          ) : null}
        </div>
        <label>
          Size
          <input value={size} onChange={(e) => setSize(e.target.value)} />
        </label>
        <label>
          Records
          <input value={records} onChange={(e) => setRecords(e.target.value)} />
        </label>
      </div>
      <MenuSelect
        label="License template *"
        value={license}
        options={LICENSE_OPTIONS}
        onChange={setLicense}
      />
      <p className="form-footnote">{blurb}</p>
      <label>
        Description *
        <textarea
          required
          rows={5}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
        />
      </label>
      <MenuSelect
        label="Status *"
        value={status}
        options={statusOptions}
        onChange={setStatus}
      />
      {connectReady === false ? (
        <p className="form-footnote" role="status">
          {PUBLISH_REQUIRES_PAYOUTS}{" "}
          <Link className="text-button" href={PAYOUTS_HREF}>
            Set up payouts
          </Link>
        </p>
      ) : null}
      <label>
        Dataset file
        <input
          type="file"
          onChange={(e) => setFile(e.target.files?.[0] ?? null)}
        />
      </label>
      <p className="form-footnote">
        {file
          ? `Will upload: ${file.name}`
          : attachedName
            ? `Attached: ${attachedName}`
            : "Optional — buyers can download only after purchase once a file is attached. Stored in the private datacuts bucket."}
      </p>
      <label>
        Sample file
        <input
          type="file"
          onChange={(e) => setSampleFile(e.target.files?.[0] ?? null)}
        />
      </label>
      <p className="form-footnote">
        {sampleFile
          ? `Will upload sample: ${sampleFile.name}`
          : attachedSampleName
            ? `Sample attached: ${attachedSampleName}`
            : "Optional preview — guests can download without purchase. Keep it small (tens–hundreds of rows); omit secrets/PII you would not publish for free. Platform does not verify content vs the full file."}
      </p>
      {error ? <p className="form-error">{error}</p> : null}
      <div className="form-actions">
        <button type="submit" className="primary-button" disabled={busy || !canSave}>
          {busy ? "Saving…" : "Save listing"}
        </button>
        <Link className="text-button" href="/dashboard">
          Cancel
        </Link>
      </div>
    </form>
  );
}
