import { test } from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { _electron } from 'playwright';

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));

test('spike: report speech synthesis support in Electron', async (t) => {
  const app = await _electron.launch({ args: [root] });
  try {
    const win = await app.firstWindow();
    const first = await win.evaluate(() => ({
      has: 'speechSynthesis' in window,
      voices: window.speechSynthesis ? window.speechSynthesis.getVoices().length : 0,
    }));
    await win.waitForTimeout(500);
    const later = await win.evaluate(() =>
      window.speechSynthesis ? window.speechSynthesis.getVoices().length : 0,
    );
    console.log('SPEECH_SPIKE', JSON.stringify({ first, laterVoices: later }));
    assert.equal(first.has, true);
    if (later === 0) {
      t.skip('no system speech voices on this machine');
      return;
    }
    assert.ok(later > 0, 'system voices load after the voiceschanged event');
  } finally {
    await app.close();
  }
});
