'use strict';

const PREFIX = 'butterfly-garden.';

function pickButterflyKeys(input) {
  if (!input || typeof input !== 'object' || Array.isArray(input)) return {};
  const picked = {};
  for (const [key, value] of Object.entries(input)) {
    if (key.startsWith(PREFIX) && typeof value === 'string') picked[key] = value;
  }
  return picked;
}

function pageHtml() {
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Bring the garden across</title>
<style>
  :root { --ink:#3b352b; --paper:#fbf6ea; }
  * { box-sizing: border-box; }
  body { margin:0; font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",system-ui,sans-serif; background:linear-gradient(180deg,#fbf6ea,#efe6d3); color:var(--ink); }
  main { max-width:760px; margin:0 auto; padding:6vh 32px 8vh; }
  h1 { font-size:34px; margin:0 0 8px; letter-spacing:-.02em; }
  .lead { font-size:18px; line-height:1.5; opacity:.75; margin:0 0 32px; }
  section { background:rgba(255,255,255,.65); border-radius:22px; padding:22px 24px; margin-bottom:18px; box-shadow:0 10px 30px rgba(59,53,43,.08); }
  h2 { font-size:19px; margin:0 0 10px; }
  p { line-height:1.5; margin:0 0 12px; }
  code { background:rgba(59,53,43,.08); padding:2px 7px; border-radius:7px; font-size:15px; }
  button { font:inherit; font-weight:700; border:0; border-radius:14px; padding:12px 22px; background:#2f7d4f; color:#fff; cursor:pointer; }
  button:hover { filter:brightness(1.06); }
  textarea { width:100%; min-height:120px; margin:10px 0 12px; border-radius:14px; border:1px solid rgba(59,53,43,.2); padding:12px; font-family:ui-monospace,Menlo,monospace; font-size:13px; }
  pre { margin:10px 0 0; font-size:14px; opacity:.7; white-space:pre-wrap; }
  #status { min-height:22px; font-weight:600; margin-top:10px; }
</style>
</head>
<body>
<main>
  <h1>Bring the garden across</h1>
  <p class="lead">Charlotte's progress lives in the browser she played in. Copy it once here, restore it into this window, then open Charlotte's Games.</p>

  <section>
    <h2>1 · In the old browser</h2>
    <p>Open <code>http://127.0.0.1:8940/</code> in the browser where she played, then press <strong>Copy save</strong>.</p>
    <button id="copy">Copy save</button>
    <pre id="found"></pre>
  </section>

  <section>
    <h2>2 · In this window</h2>
    <p>Paste what you copied, then press <strong>Restore into this app</strong>.</p>
    <textarea id="payload" placeholder="Paste the copied save here"></textarea>
    <button id="restore">Restore into this app</button>
    <p id="status" role="status"></p>
  </section>

  <section>
    <h2>3 · Finish</h2>
    <p>Quit with ⌘Q, then open Charlotte's Games. Continue should load her garden.</p>
  </section>
</main>
<script>
  const PREFIX = 'butterfly-garden.';
  const status = document.getElementById('status');

  function currentKeys() {
    const found = {};
    for (let i = 0; i < localStorage.length; i += 1) {
      const key = localStorage.key(i);
      if (key && key.startsWith(PREFIX)) found[key] = localStorage.getItem(key);
    }
    return found;
  }

  const found = currentKeys();
  document.getElementById('found').textContent = Object.keys(found).length
    ? Object.keys(found).length + ' save keys found in this browser.'
    : 'No save keys found in this browser.';

  document.getElementById('copy').addEventListener('click', async () => {
    const text = JSON.stringify(found, null, 2);
    document.getElementById('payload').value = text;
    try {
      await navigator.clipboard.writeText(text);
      status.textContent = 'Copied. Paste it into the other window.';
    } catch {
      document.getElementById('payload').select();
      status.textContent = 'Select the text above and copy it, then paste in the other window.';
    }
  });

  document.getElementById('restore').addEventListener('click', () => {
    let data;
    try {
      data = JSON.parse(document.getElementById('payload').value);
    } catch {
      status.textContent = 'That text is not valid save data.';
      return;
    }

    const picked = {};
    for (const [key, value] of Object.entries(data || {})) {
      if (key.startsWith(PREFIX) && typeof value === 'string') picked[key] = value;
    }

    const count = Object.keys(picked).length;
    if (!count) {
      status.textContent = 'No butterfly-garden keys found in that text.';
      return;
    }

    const existing = currentKeys();
    if (Object.keys(existing).length && !window.confirm('Replace the progress already in this app?')) {
      status.textContent = 'Nothing changed.';
      return;
    }

    for (const [key, value] of Object.entries(picked)) localStorage.setItem(key, value);
    status.textContent = 'Restored ' + count + ' keys. Quit with ⌘Q and open Charlotte\\'s Games.';
  });
</script>
</body>
</html>`;
}

module.exports = { pickButterflyKeys, pageHtml, PREFIX };
