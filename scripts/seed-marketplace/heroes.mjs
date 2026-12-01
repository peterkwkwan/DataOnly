#!/usr/bin/env node
/**
 * Hero seed helper:
 *   node scripts/seed-marketplace/heroes.mjs --emit-sql
 *   node --env-file=apps/web/.env.local scripts/seed-marketplace/heroes.mjs --upload
 *
 * --upload requires seed-heroes.sql already applied (rows 101–120 exist).
 * Creates sample CSV + full ZIP (csv+LICENSE+README) in private `datacuts` bucket.
 */
import { spawnSync } from "node:child_process";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { writeFileSync } from "node:fs";
import { HEROES } from "./heroes-data.mjs";
import { adminClient, uploadHeroFiles } from "./lib.mjs";

const __dirname = dirname(fileURLToPath(import.meta.url));
const args = new Set(process.argv.slice(2));

if (args.has("--help") || args.size === 0) {
  console.log(`DataOnly hero seed
=================
1. Paste supabase/migrations/20260331000000_seed_marketplace.sql
2. Paste supabase/seed-heroes.sql (or regenerate with --emit-sql)
3. Set STRIPE_HOUSE_CONNECT_ACCOUNT_ID to your platform Connect account
4. Upload files:
     npm run seed:heroes -- --upload
5. Smoke Buy → Sample → Download on any /datacuts/<hero-slug>

Flags:
  --emit-sql   Regenerate supabase/seed-heroes.sql from heroes-data.mjs
  --upload     Upload sample + full artifacts; set storage_* columns
  --list       Print hero slugs / prices
`);
  process.exit(0);
}

if (args.has("--list")) {
  for (const h of HEROES) {
    console.log(`${h.id}\t$${h.price}\t${h.categoryId}\t${h.slug}`);
  }
  process.exit(0);
}

if (args.has("--emit-sql")) {
  const r = spawnSync(process.execPath, [join(__dirname, "emit-sql.mjs")], {
    stdio: "inherit",
  });
  process.exit(r.status ?? 1);
}

if (args.has("--upload")) {
  const client = adminClient();
  const ok = [];
  for (const hero of HEROES) {
    process.stdout.write(`upload ${hero.slug}… `);
    const paths = await uploadHeroFiles(client, hero);
    console.log(`ok (${paths.fullKey})`);
    ok.push(hero.slug);
  }
  // Marker so pipeline scaffold knows heroes landed
  writeFileSync(
    join(__dirname, ".heroes-uploaded.json"),
    JSON.stringify({ at: new Date().toISOString(), slugs: ok }, null, 2),
  );
  console.log(`Uploaded ${ok.length} heroes. Smoke: open /datacuts/${ok[0]}`);
  process.exit(0);
}

console.error("Unknown flags. Try --help");
process.exit(1);
