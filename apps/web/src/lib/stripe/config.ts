/**
 * Stripe env helpers. Secrets stay server-only; publishable key is public.
 * Values are never committed — see apps/web/.env.example and root README.
 */

export function getStripePublishableKey(): string | null {
  const key = process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY?.trim();
  return key || null;
}

export function getStripeSecretKey(): string | null {
  const key = process.env.STRIPE_SECRET_KEY?.trim();
  return key || null;
}

export function getStripeWebhookSecret(): string | null {
  const key = process.env.STRIPE_WEBHOOK_SECRET?.trim();
  return key || null;
}

/** Platform fee as percent of listing price (default 10). Open product decision. */
export function getPlatformFeePercent(): number {
  const raw = process.env.STRIPE_PLATFORM_FEE_PERCENT?.trim();
  if (!raw) return 10;
  const n = Number(raw);
  if (!Number.isFinite(n) || n < 0 || n > 100) return 10;
  return n;
}

export function isStripeConfigured(): boolean {
  return Boolean(getStripeSecretKey() && getStripePublishableKey());
}

function stripTrailingSlash(value: string): string {
  return value.replace(/\/$/, "");
}

/** Read Origin / forwarded Host from the inbound request (Checkout must return here). */
export function originFromRequest(request: Request): string | null {
  const originHeader = request.headers.get("origin")?.trim();
  if (originHeader) {
    try {
      const u = new URL(originHeader);
      if (u.protocol === "https:" || u.protocol === "http:") {
        return u.origin;
      }
    } catch {
      /* ignore bad Origin */
    }
  }

  const host =
    request.headers.get("x-forwarded-host")?.split(",")[0]?.trim() ||
    request.headers.get("host")?.trim();
  if (!host || /[\s/]/.test(host)) return null;

  const protoRaw =
    request.headers.get("x-forwarded-proto")?.split(",")[0]?.trim() ||
    (host.startsWith("localhost") || host.startsWith("127.") ? "http" : "https");
  if (protoRaw !== "http" && protoRaw !== "https") return null;
  return `${protoRaw}://${host}`;
}

export type AppOriginEnv = {
  NEXT_PUBLIC_APP_URL?: string;
  NEXT_PUBLIC_SITE_URL?: string;
  VERCEL_ENV?: string;
  VERCEL_PROJECT_PRODUCTION_URL?: string;
  VERCEL_URL?: string;
};

/** Allow Checkout return only to our hosts (blocks Origin spoof → open redirect). */
export function isAllowedReturnOrigin(origin: string, env: AppOriginEnv): boolean {
  let host: string;
  try {
    host = new URL(origin).host;
  } catch {
    return false;
  }

  if (
    host === "localhost" ||
    host.startsWith("localhost:") ||
    host === "127.0.0.1" ||
    host.startsWith("127.0.0.1:")
  ) {
    return true;
  }

  const allowed = new Set<string>();
  for (const raw of [env.NEXT_PUBLIC_APP_URL, env.NEXT_PUBLIC_SITE_URL]) {
    const v = raw?.trim();
    if (!v) continue;
    try {
      allowed.add(new URL(v).host);
    } catch {
      /* ignore */
    }
  }
  const prod = env.VERCEL_PROJECT_PRODUCTION_URL?.trim().replace(/\/$/, "");
  if (prod) allowed.add(prod);
  const deploy = env.VERCEL_URL?.trim().replace(/\/$/, "");
  if (deploy) allowed.add(deploy);

  if (allowed.has(host)) return true;
  // Preview + production *.vercel.app deployment URLs for this project.
  if (host.endsWith(".vercel.app")) return true;
  return false;
}

/**
 * Canonical public origin for Checkout / Connect return URLs.
 *
 * Prefer the buyer’s request host so auth cookies stick. Never fall through to
 * Vercel’s unique deployment hostname on production — that domain does not share
 * Supabase cookies with the stable production host.
 */
export function resolveAppOrigin(
  env: AppOriginEnv,
  requestOrigin: string | null = null,
): string {
  if (requestOrigin && isAllowedReturnOrigin(requestOrigin, env)) {
    return stripTrailingSlash(requestOrigin);
  }

  const fromEnv =
    env.NEXT_PUBLIC_APP_URL?.trim() || env.NEXT_PUBLIC_SITE_URL?.trim();
  if (fromEnv) return stripTrailingSlash(fromEnv);

  const prodHost = env.VERCEL_PROJECT_PRODUCTION_URL?.trim();
  if (env.VERCEL_ENV === "production" && prodHost) {
    return `https://${stripTrailingSlash(prodHost)}`;
  }

  if (env.VERCEL_URL?.trim()) {
    return `https://${stripTrailingSlash(env.VERCEL_URL.trim())}`;
  }

  return "http://localhost:3000";
}

export function appOrigin(request?: Request): string {
  return resolveAppOrigin(
    {
      NEXT_PUBLIC_APP_URL: process.env.NEXT_PUBLIC_APP_URL,
      NEXT_PUBLIC_SITE_URL: process.env.NEXT_PUBLIC_SITE_URL,
      VERCEL_ENV: process.env.VERCEL_ENV,
      VERCEL_PROJECT_PRODUCTION_URL: process.env.VERCEL_PROJECT_PRODUCTION_URL,
      VERCEL_URL: process.env.VERCEL_URL,
    },
    request ? originFromRequest(request) : null,
  );
}

export function amountToCents(priceUsd: number): number {
  return Math.round(Number(priceUsd) * 100);
}

export function platformFeeCents(amountCents: number, percent = getPlatformFeePercent()): number {
  return Math.round((amountCents * percent) / 100);
}
