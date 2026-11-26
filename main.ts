/* DompetKeluarga — main.ts
   Program penyerahan entry: menyalin app/ dan screenshots/ dari
   repo ke direktori keluaran, lalu menulis dossier.json dengan
   buildDossier dari vendor/makefun-frontend.ts (salinan kit).
   Di luar grader, MAKEFUN_OUTPUT_DIR menggantikan /output. */

import { buildDossier } from "./vendor/makefun-frontend.ts";
import { cp, mkdir, rm, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const REPO_ROOT = dirname(fileURLToPath(import.meta.url));
const OUTPUT_DIR = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

async function main(): Promise<void> {
  await rm(OUTPUT_DIR, { recursive: true, force: true });
  await mkdir(OUTPUT_DIR, { recursive: true });
  await cp(join(REPO_ROOT, "app"), join(OUTPUT_DIR, "app"), { recursive: true });
  await cp(join(REPO_ROOT, "screenshots"), join(OUTPUT_DIR, "screenshots"), { recursive: true });
  /* buildDossier membaca app/ dan screenshots/ dari root repo dan
     mengembalikan byte dossier.json; caps mengikuti syarat kompetisi. */
  const dossier = await buildDossier(REPO_ROOT, {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    app_max_files: 993,
    app_max_bytes: 16777216
  });
  await writeFile(join(OUTPUT_DIR, "dossier.json"), dossier);
}

await main();
