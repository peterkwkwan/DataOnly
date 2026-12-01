import { isCreatorConnectReady } from "@/lib/stripe/connect-ready";

/**
 * Platform-owned Connect account for house/curated listings (creators.user_id null).
 * One shared destination — not per-brand Express.
 */
export function getHouseConnectAccountId(): string | null {
  const id = process.env.STRIPE_HOUSE_CONNECT_ACCOUNT_ID?.trim();
  return id || null;
}

/** Soft tell: in-house brands are not linked to an auth user. */
export function isHouseCreator(creator: {
  user_id?: string | null;
  userId?: string | null;
}): boolean {
  const linked = creator.user_id ?? creator.userId ?? null;
  return !linked;
}

export type CheckoutDestination = {
  accountId: string;
  /** true when using STRIPE_HOUSE_CONNECT_ACCOUNT_ID */
  house: boolean;
};

/**
 * Prefer the creator’s own Connect account when ready; otherwise the shared
 * house seller account for curated (user_id-null) brands.
 */
export function resolveCheckoutDestination(creator: {
  user_id?: string | null;
  userId?: string | null;
  stripe_account_id?: string | null;
  stripeAccountId?: string | null;
  stripe_charges_enabled?: boolean | null;
  stripeChargesEnabled?: boolean | null;
}): CheckoutDestination | null {
  const ownId = (creator.stripe_account_id ?? creator.stripeAccountId)?.trim() || null;
  const ownCharges = creator.stripe_charges_enabled ?? creator.stripeChargesEnabled ?? false;
  if (isCreatorConnectReady(ownId, ownCharges)) {
    return { accountId: ownId!, house: false };
  }

  if (!isHouseCreator(creator)) return null;

  const houseId = getHouseConnectAccountId();
  if (!houseId) return null;
  return { accountId: houseId, house: true };
}

function selfCheck() {
  const prev = process.env.STRIPE_HOUSE_CONNECT_ACCOUNT_ID;
  process.env.STRIPE_HOUSE_CONNECT_ACCOUNT_ID = "acct_house";
  const house = resolveCheckoutDestination({
    user_id: null,
    stripe_account_id: null,
    stripe_charges_enabled: false,
  });
  if (!house?.house || house.accountId !== "acct_house") {
    throw new Error("house destination");
  }
  const own = resolveCheckoutDestination({
    user_id: "u1",
    stripe_account_id: "acct_own",
    stripe_charges_enabled: true,
  });
  if (!own || own.house || own.accountId !== "acct_own") {
    throw new Error("own destination");
  }
  const blocked = resolveCheckoutDestination({
    user_id: "u1",
    stripe_account_id: null,
    stripe_charges_enabled: false,
  });
  if (blocked) throw new Error("real creator without Connect must fail");
  if (prev === undefined) delete process.env.STRIPE_HOUSE_CONNECT_ACCOUNT_ID;
  else process.env.STRIPE_HOUSE_CONNECT_ACCOUNT_ID = prev;
}
selfCheck();
