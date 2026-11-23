'use strict';

const http = require('node:http');
const path = require('node:path');
const os = require('node:os');
const childProcess = require('node:child_process');

const BUTTERFLY_URL = 'http://127.0.0.1:8940/';
const DEFAULT_ROOT =
  process.env.BUTTERFLY_ROOT || path.join(os.homedir(), 'butterfly-garden');

let child = null;

function probe(url, timeoutMs = 1000) {
  return new Promise((resolve) => {
    const req = http.get(url, (res) => {
      res.resume();
      resolve(true);
    });
    req.setTimeout(timeoutMs, () => {
      req.destroy();
      resolve(false);
    });
    req.on('error', () => resolve(false));
  });
}

async function ensureButterfly({
  root = DEFAULT_ROOT,
  spawn = childProcess.spawn,
  probeFn = probe,
  intervalMs = 100,
  attempts = 50,
} = {}) {
  if (await probeFn(BUTTERFLY_URL)) return { ok: true, started: false };

  if (child) {
    try {
      child.kill();
    } catch {
      // already gone
    }
    child = null;
  }

  const spawned = spawn(process.execPath, [path.join(root, 'tools', 'serve.mjs'), '8940'], {
    env: { ...process.env, ELECTRON_RUN_AS_NODE: '1' },
    stdio: 'ignore',
  });
  child = spawned;
  if (spawned && typeof spawned.on === 'function') {
    spawned.on('error', () => {
      // the poll below reports the failure; never throw from a spawn error
    });
  }

  for (let i = 0; i < attempts; i += 1) {
    await new Promise((resolve) => setTimeout(resolve, intervalMs));
    if (await probeFn(BUTTERFLY_URL)) return { ok: true, started: true };
  }
  return { ok: false, started: false };
}

function stopButterfly() {
  if (!child) return;
  try {
    child.kill();
  } catch {
    // already gone
  }
  child = null;
}

module.exports = { probe, ensureButterfly, stopButterfly, BUTTERFLY_URL };
