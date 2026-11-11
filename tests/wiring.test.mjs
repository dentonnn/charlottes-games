import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { _electron } from 'playwright';

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const HUB_URL = 'http://127.0.0.1:8941/';

// Butterfly Garden is a separate project. When it is not installed (CI), tests that need the real
// game skip instead of asserting against a fixture that is not the game.
const BUTTERFLY_ROOT =
  process.env.BUTTERFLY_ROOT || path.join(os.homedir(), 'butterfly-garden');
const hasButterfly = fs.existsSync(path.join(BUTTERFLY_ROOT, 'tools', 'serve.mjs'));

test('application menu exposes quit only', async () => {
  const app = await _electron.launch({ args: [root] });
  try {
    const roles = await app.evaluate(({ Menu }) => {
      const menu = Menu.getApplicationMenu();
      if (!menu) return [];
      const out = [];
      for (const item of menu.items) {
        if (item.submenu) out.push(...item.submenu.items.map((sub) => sub.role ?? sub.label));
        else out.push(item.role ?? item.label);
      }
      return out;
    });
    assert.deepEqual(roles, ['quit']);
  } finally {
    await app.close();
  }
});

test('a failed game load returns home with a toast', async () => {
  const app = await _electron.launch({ args: [root] });
  try {
    const win = await app.firstWindow();
    await win.waitForSelector('.tile[aria-selected="true"]');

    await win.goto('http://127.0.0.1:9/broken').catch(() => {});
    await win.waitForURL(/127\.0\.0\.1:8941\//, { timeout: 15000 });
    await win.waitForSelector('.toast.show');
    assert.match(await win.locator('#toast').textContent(), /didn't open/);
  } finally {
    await app.close();
  }
});

test('a crashed game renderer returns home', async () => {
  const app = await _electron.launch({ args: [root] });
  try {
    const win = await app.firstWindow();
    await win.waitForSelector('.tile[aria-selected="true"]');

    await win.evaluate(() => {
      window.launcher.launch('penelope');
    });
    await win.waitForURL(/\/games\/penelope\//);
    await win.waitForTimeout(300);

    await app.evaluate(({ BrowserWindow }) => {
      const wc = BrowserWindow.getAllWindows()[0].webContents;
      wc.emit('render-process-gone', {}, { reason: 'crashed' });
    });

    const url = await app.evaluate(async ({ BrowserWindow }) => {
      const wc = BrowserWindow.getAllWindows()[0].webContents;
      for (let i = 0; i < 150; i += 1) {
        const current = new URL(wc.getURL());
        if (current.port === '8941' && current.pathname === '/') return wc.getURL();
        await new Promise((resolve) => setTimeout(resolve, 100));
      }
      throw new Error('renderer did not return home');
    });

    assert.match(url, /127\.0\.0\.1:8941\/\?toast=/);
  } finally {
    await app.close();
  }
});

test('butterfly: Esc pauses first, a second Esc returns home', async (t) => {
  if (!hasButterfly) {
    t.skip(`butterfly-garden not installed at ${BUTTERFLY_ROOT}`);
    return;
  }
  const app = await _electron.launch({ args: [root] });
  try {
    const win = await app.firstWindow();
    await win.waitForSelector('.tile[aria-selected="true"]');

    await win.evaluate(() => {
      window.launcher.launch('butterfly');
    });
    await win.waitForURL('http://127.0.0.1:8940/', { timeout: 20000 });
    await win.waitForTimeout(1200);

    for (let i = 0; i < 20; i += 1) {
      const flying = await win.evaluate(() => window.__bg && window.__bg().paused === false);
      if (flying) break;
      await win.keyboard.press('Enter');
      await win.waitForTimeout(400);
    }
    assert.equal(await win.evaluate(() => window.__bg().paused), false);

    await win.keyboard.press('Escape');
    await win.waitForSelector('.menu:not([hidden])', { timeout: 5000 });
    assert.match(win.url(), /127\.0\.0\.1:8940/);

    await win.keyboard.press('Escape');
    await win.waitForURL(/127\.0\.0\.1:8941\//, { timeout: 10000 });
  } finally {
    await app.close();
  }
});

test('hub selects, validates launches, and Esc returns home', async () => {
  const app = await _electron.launch({ args: [root] });
  try {
    const win = await app.firstWindow();
    await win.waitForSelector('.tile[aria-selected="true"]');

    assert.equal(await win.locator('.tile').count(), 3);
    assert.equal(
      await win.locator('.tile[aria-selected="true"] .title').textContent(),
      'Butterfly Garden',
    );

    await win.keyboard.press('ArrowRight');
    assert.equal(
      await win.locator('.tile[aria-selected="true"] .title').textContent(),
      'Penelope the Pangolin',
    );

    assert.equal(await win.evaluate(() => window.launcher.launch('nope')), false);

    await win.evaluate(() => {
      window.launcher.launch('penelope');
    });
    await win.waitForURL(/\/games\/penelope\//);

    await win.keyboard.press('Escape');
    await win.waitForURL(HUB_URL);
  } finally {
    await app.close();
  }
});
