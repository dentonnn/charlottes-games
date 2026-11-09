import path from 'node:path';
import { _electron } from 'playwright';

const exe = path.resolve(
  "dist/Charlotte's Games-darwin-arm64/Charlotte's Games.app/Contents/MacOS/Charlotte's Games",
);

const app = await _electron.launch({ executablePath: exe });
try {
  const win = await app.firstWindow();
  await win.waitForSelector('.tile[aria-selected="true"]');
  await win.screenshot({ path: 'docs/reviews/packaged-hub.png' });

  await win.keyboard.press('Enter');
  await win.waitForURL('http://127.0.0.1:8940/', { timeout: 20000 });
  await win.waitForTimeout(1200);
  await win.screenshot({ path: 'docs/reviews/packaged-butterfly.png' });

  await win.keyboard.press('Escape');
  await win.waitForURL('http://127.0.0.1:8941/');
  console.log('PACKAGED_OK');
} finally {
  await app.close();
}
