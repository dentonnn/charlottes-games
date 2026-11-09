import { test } from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import { probe, ensureButterfly, stopButterfly } from '../src/butterfly.js';

test('probe detects a live server', async (t) => {
  const srv = http.createServer((req, res) => res.end('ok'));
  await new Promise((resolve) => srv.listen(0, '127.0.0.1', resolve));
  t.after(() => new Promise((resolve) => srv.close(resolve)));
  const port = srv.address().port;
  assert.equal(await probe(`http://127.0.0.1:${port}/`), true);
});

test('probe is false when nothing listens', async () => {
  assert.equal(await probe('http://127.0.0.1:9/', 400), false);
});

test('ensureButterfly does not spawn when already up', async () => {
  let spawned = false;
  const result = await ensureButterfly({
    probeFn: async () => true,
    spawn: () => {
      spawned = true;
      return { kill() {} };
    },
  });
  assert.deepEqual(result, { ok: true, started: false });
  assert.equal(spawned, false);
});

test('ensureButterfly spawns electron-as-node and waits for the port', async (t) => {
  let calls = 0;
  let call = null;
  const fakeChild = { killed: false, kill() { this.killed = true; } };
  t.after(() => stopButterfly());

  const result = await ensureButterfly({
    probeFn: async () => {
      calls += 1;
      return calls > 1;
    },
    spawn: (cmd, args, opts) => {
      call = { cmd, args, opts };
      return fakeChild;
    },
    intervalMs: 1,
  });

  assert.deepEqual(result, { ok: true, started: true });
  assert.equal(call.cmd, process.execPath);
  assert.ok(call.args[0].endsWith('/tools/serve.mjs'));
  assert.equal(call.args[1], '8940');
  assert.equal(call.opts.env.ELECTRON_RUN_AS_NODE, '1');
});

test('stopButterfly kills only a spawned child', async (t) => {
  let call = null;
  t.after(() => stopButterfly());
  const fakeChild = { killed: false, kill() { this.killed = true; } };
  await ensureButterfly({
    probeFn: async () => Boolean(call),
    spawn: (cmd, args, opts) => {
      call = { cmd, args, opts };
      return fakeChild;
    },
    intervalMs: 1,
  });
  stopButterfly();
  assert.equal(fakeChild.killed, true);
});

test('spawn errors do not crash the wait', async (t) => {
  const { EventEmitter } = await import('node:events');
  const emitter = new EventEmitter();
  t.after(() => stopButterfly());

  const result = await ensureButterfly({
    probeFn: async () => false,
    spawn: () => emitter,
    intervalMs: 1,
    attempts: 3,
  });

  emitter.emit('error', new Error('spawn failed'));
  assert.deepEqual(result, { ok: false, started: false });
});

test('a second ensure kills the previous child instead of leaking it', async (t) => {
  t.after(() => stopButterfly());
  const children = [];
  const spawn = () => {
    const child = { killed: false, kill() { this.killed = true; } };
    children.push(child);
    return child;
  };

  await ensureButterfly({ probeFn: async () => false, spawn, intervalMs: 1, attempts: 1 });
  await ensureButterfly({ probeFn: async () => false, spawn, intervalMs: 1, attempts: 1 });

  assert.equal(children.length, 2);
  assert.equal(children[0].killed, true);
});
