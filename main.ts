// Verdant Acres — the hand-in program for make.fun (Node 22, stdlib only).
//
// What it does, in order: it checks the entry is complete (validate),
// stages game/ and screenshots/ beside it into the output directory, and
// writes /output/dossier.json with buildDossier from vendor/makefun-game.ts.
// Outside the grader, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
//
// The dossier caps come from the competition kit (reference/gate.json): only
// text_max_bytes shapes the dossier bytes; the rest refuse an entry the
// scorer would refuse — more than 4 screenshots or one over 256 KiB, more
// than 993 files in game/ or 48 MiB of game files in all, or a path under
// game/ over 1000 bytes.

import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  buildDossier, DOSSIER_MAX_BYTES, DOSSIER_MAX_IMAGES, DossierError,
  GAME_PATH_MAX_BYTES, INDEX_HTML_MAX_BYTES, type DossierCaps,
} from './vendor/makefun-game.ts';

const ENTRY = {
  repoRoot: resolve(fileURLToPath(new URL('.', import.meta.url))),
  outDir: process.env.MAKEFUN_OUTPUT_DIR ?? '/output',
  caps: {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    game_max_files: 993,
    game_max_bytes: 50331648,
    game_path_max_bytes: 1000,
  } satisfies DossierCaps,
};

// Every rule the entry must satisfy before a dossier is even attempted.
// Returns the list of problems; an empty list means the entry is complete.
function validate(root: string): string[] {
  const problems: string[] = [];
  const gameDir = join(root, 'game');
  const indexHtml = join(gameDir, 'index.html');
  if (!existsSync(indexHtml)) problems.push('game/index.html is missing (the page a browser opens)');
  else if (statSync(indexHtml).size > INDEX_HTML_MAX_BYTES) {
    problems.push(`game/index.html is over ${INDEX_HTML_MAX_BYTES} bytes`);
  }
  if (!existsSync(join(root, 'screenshots'))) problems.push('screenshots/ is missing');
  else {
    const shots = readdirSync(join(root, 'screenshots')).filter((n) => !n.startsWith('.'));
    if (shots.length === 0) problems.push('screenshots/ holds no image (the first by name is the cover)');
    if (shots.length > 4) problems.push(`screenshots/ holds ${shots.length} images (max 4)`);
  }
  if (!existsSync(join(root, 'vendor', 'makefun-game.ts'))) {
    problems.push('vendor/makefun-game.ts is missing (copy it from the kit, unchanged)');
  }
  return problems;
}

interface WalkedFile { rel: string; bytes: number }
interface WalkedTree { files: WalkedFile[]; dirs: string[]; entries: number }

// Walk a directory tree the way the dossier reader walks it: every file,
// directory and link is an entry, sizes summed, paths measured in bytes.
function walkTree(dir: string, relBase = ''): WalkedTree {
  const found: WalkedTree = { files: [], dirs: [], entries: 0 };
  const walk = (dirPath: string, rel: string): void => {
    for (const entry of readdirSync(dirPath, { withFileTypes: true })) {
      const relPath = rel === '' ? entry.name : `${rel}/${entry.name}`;
      found.entries += 1;
      const full = join(dirPath, entry.name);
      if (entry.isDirectory()) {
        found.dirs.push(relPath);
        walk(full, relPath);
      } else if (entry.isFile()) {
        found.files.push({ rel: relPath, bytes: statSync(full).size });
      } else {
        found.files.push({ rel: relPath, bytes: -1 }); // link or special file
      }
    }
  };
  walk(dir, relBase);
  return found;
}

function formatBytes(n: number): string {
  return n.toLocaleString('en-US');
}

// Every refusal buildDossier would make of the staged output, one line each,
// where buildDossier itself stops at the first. Collected by re-checking the
// same caps and rules against the staged tree, so a local run sees them all.
function collectRefusals(outDir: string, caps: DossierCaps): string[] {
  const refusals: string[] = [];
  const game = walkTree(join(outDir, 'game'));
  if (game.entries === 0) refusals.push('dossier: game/ is missing or empty (it holds the static game files)');
  const longPaths = game.files
    .filter((f) => Buffer.byteLength(f.rel) > (caps.game_path_max_bytes ?? GAME_PATH_MAX_BYTES))
    .map((f) => `dossier cap: game/${f.rel} is a path of ${formatBytes(Buffer.byteLength(f.rel))} bytes (max ${formatBytes(caps.game_path_max_bytes ?? GAME_PATH_MAX_BYTES)})`);
  refusals.push(...longPaths.slice(0, 5));
  if (longPaths.length > 5) refusals.push(`dossier cap: ... and ${longPaths.length - 5} more paths under game/ over the path cap`);
  if (game.entries > caps.game_max_files) {
    refusals.push(`dossier cap: game/ has ${formatBytes(game.entries)} files and directories (max ${formatBytes(caps.game_max_files)})`);
  }
  const gameBytes = game.files.reduce((sum, f) => sum + Math.max(0, f.bytes), 0);
  if (gameBytes > caps.game_max_bytes) {
    const biggest = [...game.files].sort((a, b) => b.bytes - a.bytes).slice(0, 3)
      .map((f) => `game/${f.rel} (${formatBytes(f.bytes)} bytes)`);
    refusals.push(`dossier cap: game/'s files come to ${formatBytes(gameBytes)} bytes (max ${formatBytes(caps.game_max_bytes)}); the largest: ${biggest.join(', ')}`);
  }
  const badLinks = game.files.filter((f) => f.bytes < 0);
  for (const f of badLinks) refusals.push(`dossier: game/${f.rel} is a symbolic link or special file (game/ holds plain files and directories only)`);
  const index = game.files.find((f) => f.rel === 'index.html');
  if (!index) refusals.push('dossier: game/index.html is missing (the page a browser opens, at game/\'s root)');
  else if (index.bytes > INDEX_HTML_MAX_BYTES) refusals.push(`dossier cap: game/index.html is ${formatBytes(index.bytes)} bytes (max ${formatBytes(INDEX_HTML_MAX_BYTES)})`);

  const shotsDir = join(outDir, 'screenshots');
  const maxShots = Math.min(caps.screenshots?.max ?? DOSSIER_MAX_IMAGES, DOSSIER_MAX_IMAGES);
  const maxShotBytes = Math.min(caps.screenshots?.max_bytes ?? DOSSIER_MAX_BYTES, DOSSIER_MAX_BYTES);
  if (!existsSync(shotsDir)) {
    refusals.push('dossier: screenshots/ is missing or not a directory');
  } else {
    const shots = readdirSync(shotsDir, { withFileTypes: true })
      .filter((e) => e.isFile() && !e.name.startsWith('.'))
      .map((e) => e.name)
      .sort();
    if (shots.length === 0) refusals.push('dossier: screenshots/ holds no image (the first by name is the cover)');
    if (shots.length > maxShots) refusals.push(`dossier cap: screenshots/ has ${shots.length} files (max ${maxShots}): ${shots.join(', ')}`);
    const pngMagic = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
    for (const name of shots) {
      const shotPath = join(shotsDir, name);
      if (!/^[A-Za-z0-9_][A-Za-z0-9._-]{0,127}$/.test(name)) {
        refusals.push(`dossier: screenshots/${name}: a name is letters, digits and . _ -, 1 to 128 characters, not starting with . or -`);
      }
      const size = statSync(shotPath).size;
      if (size > maxShotBytes) refusals.push(`dossier cap: screenshots/${name} is ${formatBytes(size)} bytes (max ${formatBytes(maxShotBytes)})`);
      const head = readFileSync(shotPath).subarray(0, 8);
      const isPng = head.equals(pngMagic);
      const isJpeg = head[0] === 0xff && head[1] === 0xd8 && head[2] === 0xff;
      if (!isPng && !isJpeg) refusals.push(`dossier: screenshots/${name} is neither a PNG nor a JPEG`);
    }
  }
  return refusals;
}

function reportRefusals(outDir: string, caps: DossierCaps, err: Error): string {
  let found: string[] = [];
  try {
    found = collectRefusals(outDir, caps);
  } catch {
    // A file that went away mid-walk: buildDossier's own words below still
    // name what it refused.
  }
  const lines = [`main.ts: no dossier.json written: buildDossier refuses this entry (${found.length} ${found.length === 1 ? 'reason' : 'reasons'}):`];
  for (const line of found) lines.push(`  ${line}`);
  lines.push(`(buildDossier stopped at the first it met: ${err.message})`);
  return lines.join('\n');
}

function handIn(): void {
  const { repoRoot, outDir, caps } = ENTRY;
  const problems = validate(repoRoot);
  if (problems.length > 0) {
    console.error('main.ts: entry is incomplete:');
    for (const p of problems) console.error(`  ${p}`);
    process.exitCode = 1;
    return;
  }
  mkdirSync(outDir, { recursive: true });
  cpSync(join(repoRoot, 'game'), join(outDir, 'game'), { recursive: true });
  mkdirSync(join(outDir, 'screenshots'), { recursive: true });
  cpSync(join(repoRoot, 'screenshots'), join(outDir, 'screenshots'), { recursive: true });
  try {
    writeFileSync(join(outDir, 'dossier.json'), buildDossier(outDir, caps));
  } catch (err) {
    if (!(err instanceof DossierError)) throw err;
    console.error(reportRefusals(outDir, caps, err));
    process.exitCode = 1;
    return;
  }
  console.log(`main.ts: dossier written to ${join(outDir, 'dossier.json')}`);
}

handIn();
