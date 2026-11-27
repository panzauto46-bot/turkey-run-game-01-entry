// Entrypoint for turkey-run-game-01 (Node 22, standard library only).
// Copies game/ and screenshots/ into /output (or MAKEFUN_OUTPUT_DIR locally),
// builds /output/dossier.json using vendor/makefun-game.ts, and ensures
// world-readable permissions (0644 files, 0755 directories) for the grader container.

import { chmodSync, cpSync, existsSync, mkdirSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const rootDir = fileURLToPath(new URL('.', import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

export const DOSSIER_CAPS = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function makeWorldReadable(targetPath: string): void {
  try {
    const info = statSync(targetPath);
    if (info.isDirectory()) {
      chmodSync(targetPath, 0o755);
      for (const entry of readdirSync(targetPath)) {
        makeWorldReadable(join(targetPath, entry));
      }
    } else if (info.isFile()) {
      chmodSync(targetPath, 0o644);
    }
  } catch {
    // Ignore chmod differences on Windows filesystems.
  }
}

export function exportTurkeyEscapeDeliverable(): void {
  mkdirSync(outputDir, { recursive: true });

  const gameOut = join(outputDir, 'game');
  cpSync(join(rootDir, 'game'), gameOut, { recursive: true });

  const shotsOut = join(outputDir, 'screenshots');
  mkdirSync(shotsOut, { recursive: true });
  const shotsSrc = join(rootDir, 'screenshots');
  if (existsSync(shotsSrc)) {
    cpSync(shotsSrc, shotsOut, { recursive: true });
  }

  const dossierBytes = buildDossier(outputDir, DOSSIER_CAPS);
  const dossierPath = join(outputDir, 'dossier.json');
  writeFileSync(dossierPath, dossierBytes);

  makeWorldReadable(gameOut);
  makeWorldReadable(shotsOut);
  makeWorldReadable(dossierPath);
}

exportTurkeyEscapeDeliverable();
