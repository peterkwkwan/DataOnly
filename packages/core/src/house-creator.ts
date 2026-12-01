/** Soft tell for in-house / curated brands: no linked auth user. */
export function isHouseCreator(creator: {
  userId?: string | null;
  user_id?: string | null;
}): boolean {
  const linked = creator.userId ?? creator.user_id ?? null;
  return !linked;
}

export const CURATED_BY_DATAONLY = "Curated by DataOnly";

function selfCheck() {
  if (!isHouseCreator({ userId: null }) || !isHouseCreator({})) {
    throw new Error("house creator null");
  }
  if (isHouseCreator({ userId: "u1" }) || isHouseCreator({ user_id: "u2" })) {
    throw new Error("linked creator");
  }
}
selfCheck();
