"use client";

import { createContext, useContext } from "react";

/** True while Explore category navigation is in flight (optimistic pill active). */
export const ExplorePendingContext = createContext(false);

export function useExplorePending() {
  return useContext(ExplorePendingContext);
}

export function ExploreGridPending() {
  return (
    <div className="explore-results-pending explore-results-pending-grid" role="status" aria-live="polite">
      <span className="dashboard-payouts-spinner" aria-hidden="true" />
      <span>Loading datacuts…</span>
    </div>
  );
}
