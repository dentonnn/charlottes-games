import path from 'node:path';
import fs from 'node:fs';
import { _electron } from 'playwright';
import { packagedAppPath, packagedExecutable } from './app-path.mjs';

const app = packagedAppPath();
const exe = packagedExecutable(app);
const outDir = process.env.EVIDENCE_DIR || 'docs/reviews';

if (!fs.existsSync(exe)) {
  console.error(`no packaged app at ${exe}`);
  console.error('run `npm run dist` first, or set PACKAGED_APP to the executable');
  process.exit(1);
}
fs.mkdirSync(outDir, { recursive: true });

const electronApp = await _electron.launch({ executablePath: exe });
try {
  const win = await electronApp.firstWindow();
  await win.waitForSelector('.tile[aria-selected="true"]');
  await win.screenshot({ path: path.join(outDir, 'packaged-hub.png') });

  await win.keyboard.press('Enter');
  await win.waitForURL('http://127.0.0.1:8940/', { timeout: 20000 });
  await win.waitForTimeout(1200);
  await win.screenshot({ path: path.join(outDir, 'packaged-butterfly.png') });

  // Butterfly's Esc is a deliberate two-step exit: pause first, then back to the hub. It is inert
  // while the title card is up, so start the game first. The first synthetic key after navigation
  // can be swallowed by window focus, so press until the game says it is flying.
  for (let attempt = 0; attempt < 6; attempt += 1) {
    if (!(await win.evaluate(() => window.__bg().paused))) break;
    await win.keyboard.press('Enter');
    await win.waitForTimeout(400);
  }
  await win.keyboard.press('Escape');
  await win.waitForSelector('.menu:not([hidden])', { timeout: 8000 });
  await win.keyboard.press('Escape');
  await win.waitForURL('http://127.0.0.1:8941/');
  console.log('PACKAGED_OK');
} finally {
  await electronApp.close();
}
