import { _electron } from 'playwright';

const app = await _electron.launch({ args: ['.'] });
const win = await app.firstWindow();
await win.waitForSelector('.tile[aria-selected="true"]');
await win.waitForTimeout(900);
await win.screenshot({ path: 'docs/reviews/hub.png' });
await app.close();
