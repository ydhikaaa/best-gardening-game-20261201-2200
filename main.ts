// Sunpatch Garden — make.fun hand-in program (Node 22, standard library only).
// The game is this directory's game/ folder: plain static files a desktop
// browser loads offline. This program copies game/ and screenshots/ to the
// output directory and writes dossier.json there with the vendored make.fun
// library, refusing (with a readable report) anything the scorer would refuse.
//
// Local run:  mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, lstatSync, mkdirSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The scorer's caps, mirrored so a local run fails exactly where the gate would.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

mkdirSync(out, { recursive: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}

try {
  writeFileSync(join(out, 'dossier.json'), buildDossier(out, caps));
  const shots = readdirSync(join(out, 'screenshots')).filter((n) => !n.startsWith('.')).sort();
  console.log(`sunpatch: dossier written (${shots.length} screenshots: ${shots.join(', ')})`);
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  console.error(`sunpatch: dossier refused: ${err.message}`);
  console.error(measure(out));
  process.exitCode = 1;
}

// A short measured summary to aim a fix: game tree size, each screenshot's bytes.
function measure(dir: string): string {
  const lines: string[] = [];
  let files = 0;
  let bytes = 0;
  const walk = (d: string) => {
    for (const e of readdirSync(d, { withFileTypes: true })) {
      const p = join(d, e.name);
      if (e.isDirectory()) walk(p);
      else if (e.isFile()) { files += 1; bytes += lstatSync(p).size; }
    }
  };
  try {
    walk(join(dir, 'game'));
    lines.push(`  game/: ${files} files, ${bytes} bytes (caps ${caps.game_max_files} files, ${caps.game_max_bytes} bytes)`);
  } catch { lines.push('  game/: unreadable'); }
  try {
    for (const name of readdirSync(join(dir, 'screenshots')).sort()) {
      lines.push(`  screenshots/${name}: ${lstatSync(join(dir, 'screenshots', name)).size} bytes (cap ${caps.screenshots.max_bytes})`);
    }
  } catch { lines.push('  screenshots/: unreadable'); }
  return lines.join('\n');
}
