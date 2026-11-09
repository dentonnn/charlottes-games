import { test } from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { _electron } from 'playwright';

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const HUB_URL = 'http://127.0.0.1:8941/';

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
