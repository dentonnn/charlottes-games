import { test } from 'node:test';
import assert from 'node:assert/strict';
import { pickButterflyKeys, pageHtml } from '../src/migrate.js';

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
