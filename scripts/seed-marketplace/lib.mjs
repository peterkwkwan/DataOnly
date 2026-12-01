import { execFileSync } from "node:child_process";
import { createClient } from "@supabase/supabase-js";
import { mkdirSync, mkdtempSync, writeFileSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { csvFor, readmeFor } from "./heroes-data.mjs";

export const DATACUT_BUCKET = "datacuts";

export function loadEnv() {
  const url =
    process.env.SUPABASE_URL?.trim() ||
    process.env.NEXT_PUBLIC_SUPABASE_URL?.trim() ||
    "";
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim() || "";
  return { url, key };
}

export function adminClient() {
  const { url, key } = loadEnv();
  if (!url || !key) {
    throw new Error(
      "Set NEXT_PUBLIC_SUPABASE_URL (or SUPABASE_URL) and SUPABASE_SERVICE_ROLE_KEY",
    );
  }
  return createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

export function buildArtifactDir(hero) {
  const dir = mkdtempSync(join(tmpdir(), `dataonly-hero-${hero.id}-`));
  const csvName = `${hero.slug}.csv`;
  const fullCsv = csvFor(hero, hero.fullRows);
  const sampleCsv = csvFor(hero, hero.sampleRows);
  writeFileSync(join(dir, csvName), fullCsv, "utf8");
  writeFileSync(join(dir, "LICENSE"), `${hero.licenseText}\n`, "utf8");
  writeFileSync(join(dir, "README.md"), readmeFor(hero), "utf8");
  writeFileSync(join(dir, "sample.csv"), sampleCsv, "utf8");

  const zipPath = join(dir, `${hero.slug}.zip`);
  execFileSync("zip", ["-q", "-j", zipPath, join(dir, csvName), join(dir, "LICENSE"), join(dir, "README.md")], {
    stdio: "pipe",
  });

  return {
    dir,
    zipPath,
    samplePath: join(dir, "sample.csv"),
    zipName: `${hero.slug}.zip`,
    sampleName: `${hero.slug}-sample.csv`,
    cleanup: () => rmSync(dir, { recursive: true, force: true }),
  };
}

export async function uploadHeroFiles(client, hero) {
  const art = buildArtifactDir(hero);
  try {
    const fullKey = `${hero.creatorId}/${hero.id}/${art.zipName}`;
    const sampleKey = `${hero.creatorId}/${hero.id}/sample/${art.sampleName}`;

    const zipBuf = readFileSync(art.zipPath);
    const sampleBuf = readFileSync(art.samplePath);

    const upFull = await client.storage
      .from(DATACUT_BUCKET)
      .upload(fullKey, zipBuf, { contentType: "application/zip", upsert: true });
    if (upFull.error) throw new Error(`full upload ${hero.slug}: ${upFull.error.message}`);

    const upSample = await client.storage
      .from(DATACUT_BUCKET)
      .upload(sampleKey, sampleBuf, { contentType: "text/csv", upsert: true });
    if (upSample.error) {
      throw new Error(`sample upload ${hero.slug}: ${upSample.error.message}`);
    }

    const { error } = await client
      .from("datacuts")
      .update({
        storage_path: fullKey,
        file_name: art.zipName,
        sample_storage_path: sampleKey,
        sample_file_name: art.sampleName,
        format: "ZIP",
        updated_at: new Date().toISOString(),
      })
      .eq("id", hero.id);

    if (error) throw new Error(`path update ${hero.slug}: ${error.message}`);
    return { fullKey, sampleKey };
  } finally {
    art.cleanup();
  }
}

export function sqlEscape(value) {
  return String(value).replace(/'/g, "''");
}

export function ensureOutDir(path) {
  mkdirSync(path, { recursive: true });
}
