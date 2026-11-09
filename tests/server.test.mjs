import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, writeFileSync, rmSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { startServer } from '../src/server.js';

function fixture() {
  const dir = mkdtempSync(path.join(os.tmpdir(), 'cg-'));
  writeFileSync(path.join(dir, 'index.html'), '<h1>hub</h1>');
  return dir;
}

test('serves hub, games, health; blocks everything else', async (t) => {
  const dir = fixture();
  const pen = path.join(dir, 'penelope.html');
  writeFileSync(pen, '<h1>pen</h1>');
  t.after(() => rmSync(dir, { recursive: true, force: true }));

  const srv = await startServer({
    port: 0,
    hubDir: dir,
    gameFiles: { '/games/penelope/': pen },
  });
  t.after(() => srv.close());

  const get = (p) => fetch(`http://127.0.0.1:${srv.port}${p}`);

  assert.equal((await get('/health')).status, 200);

  const hub = await get('/');
  assert.equal(hub.status, 200);
  assert.match(await hub.text(), /hub/);
  assert.match(hub.headers.get('cache-control'), /no-store/);

  const game = await get('/games/penelope/');
  assert.equal(game.status, 200);
  assert.match(await game.text(), /pen/);

  assert.equal((await get('/nope')).status, 404);
  assert.equal((await get('/hub/..%2f..%2fetc%2fpasswd')).status, 404);
});

test('a missing game file is a 404 page, not a 400', async (t) => {
  const dir = fixture();
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const srv = await startServer({
    port: 0,
    hubDir: dir,
    gameFiles: { '/games/gone/': path.join(dir, 'missing.html') },
  });
  t.after(() => srv.close());

  const res = await fetch(`http://127.0.0.1:${srv.port}/games/gone/`);
  assert.equal(res.status, 404);
  const body = await res.text();
  assert.doesNotMatch(body, /bad request/);
  assert.match(body, /isn't here|not here|missing/i);
});

test('a second server on a busy port rejects with EADDRINUSE', async (t) => {
  const dir = fixture();
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const first = await startServer({ port: 0, hubDir: dir });
  t.after(() => first.close());

  await assert.rejects(
    startServer({ port: first.port, hubDir: dir }),
    (error) => error.code === 'EADDRINUSE',
  );
});
