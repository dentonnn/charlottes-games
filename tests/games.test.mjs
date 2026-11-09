import { test } from 'node:test';
import assert from 'node:assert/strict';
import { GAMES, resolveGame, filterAvailable } from '../src/games.js';

test('manifest has three unique games', () => {
  assert.equal(GAMES.length, 3);
  assert.equal(new Set(GAMES.map((g) => g.id)).size, 3);
});

test('every game carries a readable tile ink', () => {
  for (const game of GAMES) {
    assert.match(game.ink, /^#[0-9a-f]{6}$/i);
  }
});

test('filterAvailable drops static games whose file is missing', () => {
  const kept = filterAvailable(
    GAMES,
    (game) => game.id,
    (id) => id !== 'penelope',
  );
  assert.deepEqual(kept.map((game) => game.id), ['butterfly', 'strawberry']);
});

test('every game points at localhost', () => {
  for (const game of GAMES) {
    assert.match(game.url, /^http:\/\/127\.0\.0\.1:\d+\//);
  }
});

test('butterfly is the one server-backed game', () => {
  assert.equal(resolveGame('butterfly').kind, 'server');
  assert.equal(resolveGame('penelope').kind, 'static');
  assert.equal(resolveGame('strawberry').kind, 'static');
});

test('unknown ids resolve to null', () => {
  assert.equal(resolveGame('alligator'), null);
  assert.equal(resolveGame('../../etc/passwd'), null);
});
