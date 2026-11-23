import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { _electron } from 'playwright';
import { pickButterflyKeys, pageHtml } from '../src/migrate.js';

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));

// The migration round-trip needs the real Butterfly Garden. Without it (CI) the pure-function tests
// still run and this one skips rather than pretending.
const BUTTERFLY_ROOT =
  process.env.BUTTERFLY_ROOT || path.join(os.homedir(), 'butterfly-garden');
const hasButterfly = fs.existsSync(path.join(BUTTERFLY_ROOT, 'tools', 'serve.mjs'));

test('picks only butterfly-garden keys', () => {
  const picked = pickButterflyKeys({
    'butterfly-garden.spring': '{"mission":3}',
    'butterfly-garden.settings': '{"mute":false}',
    somethingElse: 'nope',
    'butterfly-garden': 'missing dot',
  });
  assert.deepEqual(Object.keys(picked).sort(), [
    'butterfly-garden.settings',
    'butterfly-garden.spring',
  ]);
});

test('drops non-string values and non-objects', () => {
  assert.deepEqual(pickButterflyKeys({ 'butterfly-garden.spring': 3 }), {});
  assert.deepEqual(pickButterflyKeys(null), {});
  assert.deepEqual(pickButterflyKeys('nope'), {});
});

test('page carries copy and restore controls', () => {
  const html = pageHtml();
  assert.match(html, /Copy save/);
  assert.match(html, /Restore into this app/);
  assert.match(html, /butterfly-garden\./);
});

test('a restored save reaches butterfly at 8940', async (t) => {
  if (!hasButterfly) {
    t.skip(`butterfly-garden not installed at ${BUTTERFLY_ROOT}`);
    return;
  }
  const migrateApp = await _electron.launch({ args: [root, '--migrate'] });
  try {
    const page = await migrateApp.firstWindow();
    await page.waitForSelector('#restore');
    await page.evaluate(() => {
      localStorage.clear();
      localStorage.setItem('butterfly-garden.spring', 'old');
    });

    const payload = JSON.stringify({
      'butterfly-garden.spring': 'new',
      'butterfly-garden.settings': 'settings',
      other: 'do-not-copy',
      'butterfly-garden.bad': 5,
    });
    await page.fill('#payload', payload);
    await page.evaluate(() => {
      window.confirm = () => true;
    });
    await page.click('#restore');

    const stored = await page.evaluate(() => ({
      spring: localStorage.getItem('butterfly-garden.spring'),
      settings: localStorage.getItem('butterfly-garden.settings'),
      other: localStorage.getItem('other'),
      bad: localStorage.getItem('butterfly-garden.bad'),
    }));
    assert.equal(stored.spring, 'new');
    assert.equal(stored.settings, 'settings');
    assert.equal(stored.other, null);
    assert.equal(stored.bad, null);
  } finally {
    await migrateApp.close();
  }

  const app = await _electron.launch({ args: [root] });
  try {
    const win = await app.firstWindow();
    await win.waitForSelector('.tile[aria-selected="true"]');
    await win.evaluate(() => {
      window.launcher.launch('butterfly');
    });
    await win.waitForURL('http://127.0.0.1:8940/', { timeout: 20000 });

    const spring = await win.evaluate(() => localStorage.getItem('butterfly-garden.spring'));
    assert.equal(spring, 'new');
  } finally {
    await app.close();
  }
});
