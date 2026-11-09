import { test } from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { _electron } from 'playwright';

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));

test('app opens the hub', async () => {
  const app = await _electron.launch({ args: [root] });
  try {
    const win = await app.firstWindow();
    assert.equal(await win.title(), "Charlotte's Games");
    assert.ok(await win.locator('#hub').isVisible());
  } finally {
    await app.close();
  }
});
