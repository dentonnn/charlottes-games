import { test } from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { _electron } from 'playwright';

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const HUB_URL = 'http://127.0.0.1:8941/';
const reviews = path.join(root, 'docs', 'reviews');

test('journey: hub → Penelope → hub → Strawberry → hub', async () => {
  const app = await _electron.launch({ args: [root] });
  try {
    const win = await app.firstWindow();
    await win.waitForSelector('.tile[aria-selected="true"]');
    await win.waitForTimeout(600);
    await win.screenshot({ path: path.join(reviews, 'journey-hub.png') });

    await win.keyboard.press('ArrowRight');
    await win.keyboard.press('Enter');
    await win.waitForURL(/\/games\/penelope\//);
    await win.waitForTimeout(800);
    await win.screenshot({ path: path.join(reviews, 'journey-penelope.png') });

    await win.keyboard.press('Escape');
    await win.waitForURL(HUB_URL);
    await win.waitForSelector('.tile[aria-selected="true"]');

    await win.keyboard.press('ArrowRight');
    await win.keyboard.press('ArrowRight');
    await win.keyboard.press('Enter');
    await win.waitForURL(/\/games\/strawberry\//);
    await win.waitForTimeout(800);
    await win.screenshot({ path: path.join(reviews, 'journey-strawberry.png') });

    await win.keyboard.press('Escape');
    await win.waitForURL(HUB_URL);
    assert.ok(await win.locator('.tile[aria-selected="true"]').isVisible());
  } finally {
    await app.close();
  }
});
