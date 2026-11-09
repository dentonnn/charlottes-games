import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, writeFileSync, rmSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { startServer } from '../src/server.js';

test('serves hub, games, health; blocks everything else', async (t) => {
  const dir = mkdtempSync(path.join(os.tmpdir(), 'cg-'));
  writeFileSync(path.join(dir, 'index.html'), '<h1>hub</h1>');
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
