// DompetKeluarga — hand-in program (Node 22, standard library only).
// The site is plain static files under app/ (index.html plus its CSS and
// ES modules, no build step) with 4 screenshots under screenshots/.
// This program copies both folders into /output (or MAKEFUN_OUTPUT_DIR
// outside the grader) and writes /output/dossier.json with buildDossier
// from the vendored make.fun library, exactly as the kit's starter does.
// vendor/makefun-frontend.ts is the kit's copy, unchanged.
//
// Run it locally to check the hand-in:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-frontend.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(out, { recursive: true });
cpSync(join(here, 'app'), join(out, 'app'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}

// The scorer's caps: at most 4 screenshots, each at most 256 KiB; app/ at
// most 993 files and directories and 16 MiB; the dossier text at most
// 160 KiB. buildDossier refuses anything past those limits, so a bad
// hand-in fails here instead of silently reaching the judge.
const dossierPath = join(out, 'dossier.json');
writeFileSync(
  dossierPath,
  buildDossier(out, {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    app_max_files: 993,
    app_max_bytes: 16777216,
  }),
);

// A one-line receipt on stdout: how many app files and screenshots went
// in, and how big the dossier is. The program stays deterministic — the
// numbers depend only on the files, never on the clock or the machine.
console.log(
  `DompetKeluarga: ${readdirSync(join(out, 'app')).length} app entries, ` +
  `${readdirSync(join(out, 'screenshots')).length} screenshots, ` +
  `dossier.json ${statSync(dossierPath).size} bytes -> ${out}`,
);
