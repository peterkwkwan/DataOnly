/**
 * Self-check for Checkout return origin resolution.
 * Run: node --experimental-strip-types --test apps/web/src/lib/stripe/config.origin.test.mjs
 */
import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { pathToFileURL } from "node:url";
import path from "node:path";
import { fileURLToPath } from "node:url";

const dir = path.dirname(fileURLToPath(import.meta.url));
const configPath = pathToFileURL(path.join(dir, "config.ts")).href;

const { resolveAppOrigin, isAllowedReturnOrigin } = await import(configPath);

describe("resolveAppOrigin", () => {
  it("prefers request host over VERCEL_URL so cookies stick", () => {
    const origin = resolveAppOrigin(
      {
        VERCEL_ENV: "production",
        VERCEL_URL: "data-only-ompmso6m0-peter-kwans-projects.vercel.app",
        VERCEL_PROJECT_PRODUCTION_URL: "data-only.vercel.app",
      },
      "https://data-only.vercel.app",
    );
    assert.equal(origin, "https://data-only.vercel.app");
  });

  it("uses stable production URL when request missing and env unset", () => {
    const origin = resolveAppOrigin({
      VERCEL_ENV: "production",
      VERCEL_URL: "data-only-ompmso6m0-peter-kwans-projects.vercel.app",
      VERCEL_PROJECT_PRODUCTION_URL: "data-only.vercel.app",
    });
    assert.equal(origin, "https://data-only.vercel.app");
  });

  it("honors NEXT_PUBLIC_APP_URL when no request", () => {
    const origin = resolveAppOrigin({
      NEXT_PUBLIC_APP_URL: "https://data-only.vercel.app/",
      VERCEL_URL: "data-only-xxxx.vercel.app",
    });
    assert.equal(origin, "https://data-only.vercel.app");
  });

  it("rejects spoofed Origin", () => {
    assert.equal(
      isAllowedReturnOrigin("https://evil.example", {
        VERCEL_URL: "data-only.vercel.app",
      }),
      false,
    );
  });
});
