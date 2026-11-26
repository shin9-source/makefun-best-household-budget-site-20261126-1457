// DompetKeluarga — main.ts
// Program hand-in: menyalin app/ dan screenshots/ dari repo ini ke
// direktori output, lalu menulis /output/dossier.json dengan
// buildDossier dari vendor/makefun-frontend.ts.
// Node 22, standard library saja. Deterministik: dua kali jalan
// menulis byte yang sama.

import { cpSync, existsSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier } from "./vendor/makefun-frontend.ts";

const CAPS = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  app_max_files: 993,
  app_max_bytes: 16777216
};

async function main(): Promise<void> {
  const repoRoot = dirname(fileURLToPath(import.meta.url));
  const outDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";

  const appSrc = join(repoRoot, "app");
  const shotsSrc = join(repoRoot, "screenshots");
  const appDst = join(outDir, "app");
  const shotsDst = join(outDir, "screenshots");

  if (!existsSync(appSrc)) throw new Error("app/: tidak ditemukan di repo");
  if (!existsSync(shotsSrc)) throw new Error("screenshots/: tidak ditemukan di repo");

  mkdirSync(outDir, { recursive: true });
  rmSync(appDst, { recursive: true, force: true });
  rmSync(shotsDst, { recursive: true, force: true });
  rmSync(join(outDir, "dossier.json"), { force: true });

  // cpSync menyalin isi direktori; urutan tidak memengaruhi isi file.
  cpSync(appSrc, appDst, { recursive: true });
  cpSync(shotsSrc, shotsDst, { recursive: true });

  // Dossier dibangun dari salinan di output, supaya yang tertulis
  // persis menggambarkan berkas yang diserahkan.
  const dossier: Uint8Array = await buildDossier(outDir, CAPS);
  writeFileSync(join(outDir, "dossier.json"), dossier);

  console.log("hand-in selesai: " + outDir);
  console.log("dossier.json: " + dossier.byteLength + " byte");
}

await main();
