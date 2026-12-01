#!/usr/bin/env node
/**
 * Emits supabase/seed-heroes.sql from heroes-data.mjs (keep SQL pasteable for Peter).
 */
import { writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { HEROES, HOUSE_CREATORS } from "./heroes-data.mjs";

function esc(s) {
  return String(s).replace(/'/g, "''");
}

const __dirname = dirname(fileURLToPath(import.meta.url));
const out = join(__dirname, "../../supabase/seed-heroes.sql");

const lines = [];
lines.push(`-- Hand-crafted ~20 hero marketplace listings (DataOnly house brands).`);
lines.push(`-- Files are real open-data extracts (see scripts/seed-marketplace/extracts/).`);
lines.push(`-- Paste AFTER migrations including 20260331000000_seed_marketplace.sql`);
lines.push(`-- Then run: npm run seed:heroes -- --upload`);
lines.push(`-- (uploads sample + full ZIP with LICENSE+README into private datacuts bucket)`);
lines.push(`-- Safe to re-run: upserts by id / unique slug (also refreshes titles/descriptions/licenses).`);
lines.push(``);

lines.push(`-- House creators (user_id null — curated / shared Connect)`);
lines.push(`insert into public.creators (`);
lines.push(`  id, user_id, name, slug, specialty, cuts, followers, initials, color, verified, verified_at, bio`);
lines.push(`) values`);
lines.push(
  HOUSE_CREATORS.map((c, i) => {
    const verifiedAt = c.verified ? "now()" : "null";
    const comma = i === HOUSE_CREATORS.length - 1 ? "" : ",";
    return `  ('${esc(c.id)}', null, '${esc(c.name)}', '${esc(c.slug)}', '${esc(c.specialty)}', ${c.cuts}, '${esc(c.followers)}', '${esc(c.initials)}', '${esc(c.color)}', ${c.verified}, ${verifiedAt}, '${esc(c.bio)}')${comma}`;
  }).join("\n"),
);
lines.push(`on conflict (id) do update set`);
lines.push(`  name = excluded.name,`);
lines.push(`  slug = excluded.slug,`);
lines.push(`  specialty = excluded.specialty,`);
lines.push(`  cuts = excluded.cuts,`);
lines.push(`  followers = excluded.followers,`);
lines.push(`  initials = excluded.initials,`);
lines.push(`  color = excluded.color,`);
lines.push(`  verified = excluded.verified,`);
lines.push(`  verified_at = excluded.verified_at,`);
lines.push(`  bio = excluded.bio;`);
lines.push(``);

lines.push(`-- Hero datacuts (storage paths filled by seed:heroes --upload)`);
lines.push(`insert into public.datacuts (`);
lines.push(`  id, slug, title, creator_id, category_id, price, rating, reviews, size, records,`);
lines.push(`  accent, art, updated_label, format, license, description, status, source_url`);
lines.push(`) values`);
lines.push(
  HEROES.map((h, i) => {
    const comma = i === HEROES.length - 1 ? "" : ",";
    return `  (${h.id}, '${esc(h.slug)}', '${esc(h.title)}', '${esc(h.creatorId)}', '${esc(h.categoryId)}', ${h.price}, ${h.rating}, ${h.reviews}, '${esc(h.size)}', '${esc(h.records)}', '${esc(h.accent)}', '${esc(h.art)}', 'Updated recently', 'ZIP', '${esc(h.license)}', '${esc(h.description)}', 'published', '${esc(h.sourceUrl)}')${comma}`;
  }).join("\n"),
);
lines.push(`on conflict (id) do update set`);
lines.push(`  slug = excluded.slug,`);
lines.push(`  title = excluded.title,`);
lines.push(`  creator_id = excluded.creator_id,`);
lines.push(`  category_id = excluded.category_id,`);
lines.push(`  price = excluded.price,`);
lines.push(`  rating = excluded.rating,`);
lines.push(`  reviews = excluded.reviews,`);
lines.push(`  size = excluded.size,`);
lines.push(`  records = excluded.records,`);
lines.push(`  accent = excluded.accent,`);
lines.push(`  art = excluded.art,`);
lines.push(`  updated_label = excluded.updated_label,`);
lines.push(`  format = excluded.format,`);
lines.push(`  license = excluded.license,`);
lines.push(`  description = excluded.description,`);
lines.push(`  status = excluded.status,`);
lines.push(`  source_url = excluded.source_url;`);
lines.push(``);
lines.push(`select setval(pg_get_serial_sequence('public.datacuts', 'id'), (select coalesce(max(id), 1) from public.datacuts));`);
lines.push(``);

lines.push(`-- Seeded anonymous reviews (kill-switch: update reviews set visible=false where is_seeded;)`);
lines.push(`-- Soft hide: NEXT_PUBLIC_SHOW_SEEDED_REVIEWS=0`);
lines.push(`delete from public.reviews where is_seeded = true and datacut_id between 101 and 120;`);
lines.push(``);

let n = 0;
for (const h of HEROES) {
  const bodies = h.reviewBodies;
  for (let i = 0; i < bodies.length; i++) {
    n += 1;
    const rating = i === 0 ? 5 : 4 + (i % 2); // 5 or 4/5
    const stars = Math.min(5, Math.max(4, rating));
    lines.push(
      `insert into public.reviews (user_id, datacut_id, rating, body, visible, is_seeded, display_name)`,
    );
    lines.push(
      `values (null, ${h.id}, ${stars}, '${esc(bodies[i])}', true, true, 'Anonymous');`,
    );
  }
}
lines.push(``);
lines.push(`-- Aggregates: trigger refreshes rating/reviews from visible rows.`);
lines.push(`-- If trigger missing, nudge one update:`);
lines.push(`update public.datacuts d set updated_at = now() where d.id between 101 and 120;`);
lines.push(``);

writeFileSync(out, `${lines.join("\n")}\n`, "utf8");
console.log(`Wrote ${out} (${HEROES.length} heroes, ${n} seeded reviews)`);
