#!/usr/bin/env node
/**
 * Scaffold toward 100–200 seed listings.
 * Default is dry-run. Refuses bulk apply until heroes are proven uploaded
 * and --apply is passed. Never dumps a full 200 by default.
 *
 *   npm run seed:pipeline
 *   npm run seed:pipeline -- --apply --count 40
 */
import { existsSync, readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { HEROES, HOUSE_CREATORS } from "./heroes-data.mjs";

const __dirname = dirname(fileURLToPath(import.meta.url));
const MARKER = join(__dirname, ".heroes-uploaded.json");
const CAP = 200;
const VERTICALS = ["finance", "healthcare", "climate", "ecommerce", "geospatial", "labor"];

const args = process.argv.slice(2);
const apply = args.includes("--apply");
const countArg = args.find((a) => a.startsWith("--count="));
const count = Math.min(
  CAP - HEROES.length,
  Math.max(1, Number(countArg?.split("=")[1] || 20)),
);

function templatesFor(vertical, n) {
  const creator = HOUSE_CREATORS.find((c) => {
    // map specialty → vertical loosely via first matching hero creator in that cat
    return HEROES.some((h) => h.categoryId === vertical && h.creatorId === c.id);
  }) ?? HOUSE_CREATORS[0];

  const out = [];
  for (let i = 0; i < n; i++) {
    const idx = HEROES.length + out.length + 1;
    out.push({
      id: 200 + idx,
      slug: `${vertical}-seed-${String(idx).padStart(3, "0")}`,
      title: `${vertical[0].toUpperCase()}${vertical.slice(1)} seed cut ${idx}`,
      creatorId: creator.id,
      categoryId: vertical === "healthcare" ? "healthcare" : vertical,
      price: [9, 12, 15, 19, 24, 29, 49][i % 7],
      note: "pipeline scaffold — generate CSV + LICENSE via heroes pattern before publish",
    });
  }
  return out;
}

const per = Math.ceil(count / VERTICALS.length);
const planned = VERTICALS.flatMap((v) => templatesFor(v, per)).slice(0, count);

console.log(`DataOnly seed pipeline scaffold
================================
Heroes already defined: ${HEROES.length}
Planned additional (this run): ${planned.length}
Hard cap: ${CAP}
Mode: ${apply ? "APPLY (writes plan file only — no DB dump)" : "dry-run"}
`);

if (!existsSync(MARKER)) {
  console.log(
    "Heroes upload marker missing. Prove 20 heroes (npm run seed:heroes -- --upload) before scaling.",
  );
  if (apply) {
    console.error("Refusing --apply without .heroes-uploaded.json");
    process.exit(1);
  }
} else {
  const marker = JSON.parse(readFileSync(MARKER, "utf8"));
  console.log(`Heroes proven at ${marker.at} (${marker.slugs?.length ?? 0} slugs)`);
}

for (const row of planned.slice(0, 8)) {
  console.log(`  - ${row.slug}  $${row.price}  ${row.creatorId}`);
}
if (planned.length > 8) console.log(`  … +${planned.length - 8} more`);

const outDir = join(__dirname, "out");
mkdirSync(outDir, { recursive: true });
const planPath = join(outDir, "pipeline-plan.json");

if (apply) {
  writeFileSync(planPath, JSON.stringify({ planned, cap: CAP }, null, 2));
  console.log(`\nWrote ${planPath}`);
  console.log(
    "Next: implement generators per vertical (reuse heroes-data rowFactory pattern), then upsert + upload. Do not paste 200 rows until Buy→Download is green on heroes.",
  );
} else {
  console.log(`\nDry-run only. Re-run with --apply --count=${count} to write ${planPath}`);
}
