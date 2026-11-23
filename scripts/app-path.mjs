import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

// Single source of truth for "where is the packaged app". CI runners can report x64 under Rosetta
// while the build lands in a darwin-arm64 folder, so fall back to whatever is actually on disk.

export function packagedAppPath() {
  const arch = process.env.PACKAGED_ARCH || process.arch;
  const direct = path.resolve(`dist/Charlotte's Games-darwin-${arch}/Charlotte's Games.app`);
  if (fs.existsSync(direct) || !fs.existsSync('dist')) return direct;

  const found = fs
    .readdirSync('dist')
    .filter((name) => name.startsWith('Charlotte'))
    .map((name) => path.resolve('dist', name, "Charlotte's Games.app"))
    .find((candidate) => fs.existsSync(candidate));

  return found ?? direct;
}

export function packagedExecutable(appPath = packagedAppPath()) {
  return process.env.PACKAGED_APP || path.join(appPath, 'Contents', 'MacOS', "Charlotte's Games");
}

function isMainModule() {
  try {
    if (!process.argv[1]) return false;
    return import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href;
  } catch {
    return false;
  }
}

if (isMainModule()) {
  process.stdout.write(packagedAppPath());
}
