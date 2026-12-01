import type { VerifiedSource } from "./verified-sources";

export type { VerifiedSource, VerifiedSourcePlatform } from "./verified-sources";

export type IndustryIconName =
  | "finance"
  | "healthcare"
  | "engineering"
  | "culinary"
  | "energy"
  | "fitness";

export type LicenseTemplate = "personal" | "commercial";

export type ListingStatus = "draft" | "published" | "unpublished";

export type VerificationStatus =
  | "draft"
  | "submitted"
  | "under_review"
  | "needs_more_info"
  | "approved"
  | "rejected"
  | "revoked";

export type ProfileRole = "user" | "creator" | "admin";

export interface Category {
  id: string;
  name: string;
  slug: string;
  count: string;
  icon: IndustryIconName;
  color: string;
  blurb: string;
}

export interface Creator {
  id: string;
  name: string;
  slug: string;
  specialty: string;
  cuts: number;
  followers: string;
  initials: string;
  color: string;
  /** Verified badge from application flow or admin override */
  verified: boolean;
  bio: string;
  /** Linked auth user when creator owns an account (Alpha+) */
  userId?: string | null;
  verifiedAt?: string | null;
  revokedAt?: string | null;
  /** Stripe Connect Express account id (Beta) */
  stripeAccountId?: string | null;
  stripeChargesEnabled?: boolean;
  stripeDetailsSubmitted?: boolean;
  stripeOnboardingComplete?: boolean;
  /** Admin force-hide while investigating a report */
  hidden?: boolean;
}

export type EntitlementStatus = "pending" | "active" | "refunded" | "revoked";

export type PurchaseStatus = "paid" | "refunded";

export interface Entitlement {
  id: string;
  userId: string;
  datacutId: number;
  license: LicenseTemplate;
  licenseVersion: string;
  amountCents: number;
  currency: string;
  platformFeeCents: number;
  stripeCheckoutSessionId: string | null;
  stripePaymentIntentId: string | null;
  stripeAccountId: string | null;
  status: EntitlementStatus;
  /** ISO timestamp of first successful download; null until signed URL is minted. */
  downloadedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

/** One paid Checkout. Access stays on Entitlement. */
export interface Purchase {
  id: string;
  userId: string;
  datacutId: number;
  license: LicenseTemplate;
  amountCents: number;
  currency: string;
  stripeCheckoutSessionId: string | null;
  stripePaymentIntentId: string | null;
  status: PurchaseStatus;
  refundRequestedAt: string | null;
  refundRequestNote: string | null;
  createdAt: string;
}

export interface Datacut {
  id: number;
  slug: string;
  title: string;
  creatorId: string;
  creatorName: string;
  /** From creators.slug join — storefront href without mock catalog */
  creatorSlug?: string;
  /** From creators.verified join / mock creator record */
  creatorVerified?: boolean;
  /** From creators.user_id — null ⇒ house / Curated by DataOnly */
  creatorUserId?: string | null;
  categoryId: string;
  categoryName: string;
  price: number;
  rating: number;
  reviews: number;
  size: string;
  records: string;
  accent: string;
  art: string;
  updated: string;
  /** ISO timestamp from datacuts.updated_at (newest sort). */
  updatedAt: string;
  format: string;
  license: LicenseTemplate;
  licenseBlurb: string;
  description: string;
  /** Public catalog only includes published; owners see drafts in dashboard */
  status?: ListingStatus;
  /** Private Storage object path when a file is attached (owners / access API). */
  storagePath?: string | null;
  /** Original filename for entitled downloads. */
  fileName?: string | null;
  /** Optional sample object path; public via /api/samples/access when published. */
  sampleStoragePath?: string | null;
  /** Original filename for the sample download. */
  sampleFileName?: string | null;
}

export interface AutocompleteSuggestion {
  kind: "category" | "industry" | "datacut" | "creator";
  label: string;
  href: string;
  subtitle?: string;
}

export interface Profile {
  id: string;
  displayName: string | null;
  email: string | null;
  role: ProfileRole;
  /** ISO timestamp when current Creator ToS was accepted; null until first accept. */
  tosAcceptedAt: string | null;
  /** Version string pinned at acceptance; re-accept when it differs from CREATOR_TOS_VERSION. */
  tosVersion: string | null;
  createdAt: string;
}

export interface VerificationApplication {
  id: string;
  creatorId: string;
  status: VerificationStatus;
  identity: string;
  industries: string[];
  /** Legacy column; UI no longer writes this. Prefer `sources`. */
  portfolioLinks: string[];
  /** Alpha verified evidence: YouTube / LinkedIn links. */
  sources: VerifiedSource[];
  credentials: string | null;
  attestationAcceptedAt: string | null;
  submittedAt: string | null;
  reviewedAt: string | null;
  reviewedBy: string | null;
  rejectionReason: string | null;
  infoRequestNote: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface DatacutWriteInput {
  title: string;
  slug: string;
  categoryId: string;
  price: number;
  size: string;
  records: string;
  format: string;
  license: LicenseTemplate;
  description: string;
  accent?: string;
  art?: string;
  status?: ListingStatus;
}

export interface SupabasePublicEnv {
  url: string;
  anonKey: string;
}
