// Ladderlight's hand-in program (Node 22, standard library only). It gathers
// the game and its screenshots from beside this file, drops them into the
// output directory the grader reads, and asks the vendored make.fun library
// to write the dossier the judge reads from them. To try it locally:
//
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
//
// Outside the grader, MAKEFUN_OUTPUT_DIR stands in for /output.

import * as nodeFs from 'node:fs';
import * as nodePath from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError } from './vendor/makefun-game.ts';
import type { DossierCaps } from './vendor/makefun-game.ts';

const repoRoot = fileURLToPath(new URL('.', import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

nodeFs.mkdirSync(outputDir, { recursive: true });
nodeFs.cpSync(nodePath.join(repoRoot, 'game'), nodePath.join(outputDir, 'game'), { recursive: true });
nodeFs.mkdirSync(nodePath.join(outputDir, 'screenshots'), { recursive: true });
if (nodeFs.existsSync(nodePath.join(repoRoot, 'screenshots'))) {
  nodeFs.cpSync(nodePath.join(repoRoot, 'screenshots'), nodePath.join(outputDir, 'screenshots'), { recursive: true });
}

// The gate's own caps, as the scorer states them: the dossier text holds at
// most 160 KiB, screenshots/ at most 4 images of 256 KiB each, game/ at most
// 993 files and 48 MiB, and no path under game/ longer than 1000 bytes.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

try {
  nodeFs.writeFileSync(nodePath.join(outputDir, 'dossier.json'), buildDossier(outputDir, caps));
} catch (error) {
  if (error instanceof DossierError) {
    console.error(`main.ts: no dossier.json written: ${error.message}`);
    process.exitCode = 1;
  } else {
    throw error;
  }
}
