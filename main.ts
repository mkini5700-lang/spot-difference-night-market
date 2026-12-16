// Lantern Lane — spot-the-difference night market, hand-in program.
// Node 22+ standard library only; nothing is installed and nothing touches the network.
// It copies game/ and screenshots/ from beside this file into the output directory and
// writes dossier.json there via buildDossier from the vendored make.fun library.
// Output directory, first match wins: MAKEFUN_OUTPUT_DIR, OUTPUT_DIR, /output when that
// directory exists (the grader's container), otherwise ./output under the working directory.
//
//   MAKEFUN_OUTPUT_DIR=out node main.ts
//   python3 -m http.server 8080 --directory game   # then open http://localhost:8080
import { cpSync, existsSync, mkdirSync, readdirSync, statSync } from 'node:fs';
import { chmodSync, closeSync, fsyncSync, openSync, readFileSync, renameSync, writeSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const repoDir = fileURLToPath(new URL('.', import.meta.url));

function pickOutputDir(): string {
  const fromEnv = process.env.MAKEFUN_OUTPUT_DIR ?? process.env.OUTPUT_DIR;
  if (fromEnv) return resolve(fromEnv);
  if (existsSync('/output')) return '/output';
  return resolve(join(process.cwd(), 'output'));
}

function preflight(): void {
  const indexHtml = join(repoDir, 'game', 'index.html');
  if (!existsSync(indexHtml) || !statSync(indexHtml).isFile()) {
    throw new Error('game/index.html is missing — nothing to hand in');
  }
  const shotsDir = join(repoDir, 'screenshots');
  const shots = existsSync(shotsDir)
    ? readdirSync(shotsDir).filter((name) => !name.startsWith('.'))
    : [];
  if (shots.length < 3 || shots.length > 4) {
    throw new Error(`screenshots/ must hold 3 or 4 images, found ${shots.length}: ${shots.join(', ') || '(none)'}`);
  }
  for (const name of shots) {
    const bytes = statSync(join(shotsDir, name)).size;
    if (bytes > 262144) throw new Error(`screenshots/${name} is ${bytes} bytes, over the 262144 cap`);
  }
}

function copyEntry(out: string): void {
  mkdirSync(out, { recursive: true });
  cpSync(join(repoDir, 'game'), join(out, 'game'), { recursive: true });
  mkdirSync(join(out, 'screenshots'), { recursive: true });
  cpSync(join(repoDir, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}

const CAPS: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function writeDossierAtomically(out: string, bytes: Uint8Array): void {
  const target = join(out, 'dossier.json');
  const tmp = join(out, `.dossier.json.tmp-${process.pid}`);
  const fd = openSync(tmp, 'w', 0o644);
  try {
    let offset = 0;
    while (offset < bytes.length) offset += writeSync(fd, bytes, offset);
    fsyncSync(fd);
  } finally {
    closeSync(fd);
  }
  chmodSync(tmp, 0o644);
  renameSync(tmp, target);
  const readBack = readFileSync(target);
  if (readBack.length !== bytes.length || !readBack.equals(Buffer.from(bytes))) {
    throw new Error('dossier.json read-back verification failed');
  }
}

preflight();
const out = pickOutputDir();
copyEntry(out);
try {
  const dossier = buildDossier(out, CAPS);
  writeDossierAtomically(out, dossier);
  const shotCount = readdirSync(join(out, 'screenshots')).filter((n) => !n.startsWith('.')).length;
  console.log(`Lantern Lane handed in to ${out}: game/, ${shotCount} screenshots, dossier.json (${dossier.length} bytes)`);
} catch (err) {
  if (err instanceof DossierError) {
    console.error(`main.ts: no dossier.json written: buildDossier refuses this entry: ${err.message}`);
    process.exitCode = 1;
  } else {
    throw err;
  }
}
