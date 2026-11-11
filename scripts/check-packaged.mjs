import path from 'node:path';
import fs from 'node:fs';
import os from 'node:os';
import { _electron } from 'playwright';
import { packagedAppPath, packagedExecutable } from './app-path.mjs';

const app = packagedAppPath();
const exe = packagedExecutable(app);
const outDir = process.env.EVIDENCE_DIR || 'docs/reviews';

// Butterfly Garden is a separate project. Without it, the check still proves the packaged bundle
// boots, renders the hub, serves a static game and returns home — and says plainly what it skipped.
const BUTTERFLY_ROOT =
  process.env.BUTTERFLY_ROOT || path.join(os.homedir(), 'butterfly-garden');
const hasButterfly = fs.existsSync(path.join(BUTTERFLY_ROOT, 'tools', 'serve.mjs'));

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
  await win.waitForTimeout(600);
  await win.screenshot({ path: path.join(outDir, 'packaged-hub.png') });

  if (hasButterfly) {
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
  } else {
    const tiles = await win.locator('.tile').count();
    if (tiles < 1) throw new Error('the packaged hub rendered no tiles');

    await win.keyboard.press('ArrowRight');
    await win.keyboard.press('Enter');
    await win.waitForURL(/\/games\//, { timeout: 20000 });
    await win.keyboard.press('Escape');
    await win.waitForURL('http://127.0.0.1:8941/', { timeout: 10000 });
    console.log(
      `PACKAGED_OK (butterfly leg skipped: no butterfly-garden at ${BUTTERFLY_ROOT})`,
    );
  }
} finally {
  await electronApp.close();
}
