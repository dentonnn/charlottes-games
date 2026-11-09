(() => {
  const games = (window.launcher && window.launcher.games) || [];
  const tilesEl = document.getElementById('tiles');
  const toastEl = document.getElementById('toast');
  const tiles = [];
  let selected = 0;
  let toastTimer = null;

  function build() {
    if (!games.length) {
      tilesEl.textContent = 'No games are installed.';
      return;
    }

    games.forEach((game, index) => {
      const tile = document.createElement('button');
      tile.type = 'button';
      tile.className = 'tile';
      tile.setAttribute('role', 'option');
      tile.style.setProperty('--accent', game.accent);
      tile.style.setProperty('--accent-end', game.accentEnd);
      tile.style.setProperty('--tile-ink', game.ink || '#ffffff');

      const glyph = document.createElement('span');
      glyph.className = 'glyph';
      glyph.setAttribute('aria-hidden', 'true');
      glyph.textContent = game.glyph;

      const title = document.createElement('span');
      title.className = 'title';
      title.textContent = game.title;

      tile.append(glyph, title);
      tile.addEventListener('click', () => {
        selected = index;
        update();
        launch();
      });

      tilesEl.append(tile);
      tiles.push(tile);
    });

    update();
    setTimeout(speakName, 700);
  }

  function update() {
    tiles.forEach((tile, index) => {
      tile.setAttribute('aria-selected', String(index === selected));
    });
  }

  function launch() {
    const game = games[selected];
    if (!game) return;
    if (window.launcher && window.launcher.launch) {
      window.launcher.launch(game.id);
    }
  }

  function move(delta) {
    if (!games.length) return;
    selected = (selected + delta + games.length) % games.length;
    update();
    speakName();
  }

  function speakName() {
    const game = games[selected];
    if (!game || !('speechSynthesis' in window)) return;

    const say = () => {
      try {
        window.speechSynthesis.cancel();
        const utterance = new SpeechSynthesisUtterance(game.spoken);
        utterance.rate = 0.92;
        utterance.pitch = 1.05;
        window.speechSynthesis.speak(utterance);
      } catch {
        // silence is acceptable
      }
    };

    if (window.speechSynthesis.getVoices().length) {
      say();
      return;
    }

    const onVoices = () => {
      window.speechSynthesis.removeEventListener('voiceschanged', onVoices);
      say();
    };
    window.speechSynthesis.addEventListener('voiceschanged', onVoices);
  }

  function showToast(message) {
    toastEl.textContent = message;
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('show'), 2800);
  }

  window.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowRight' || event.key === 'ArrowDown') {
      event.preventDefault();
      move(1);
    } else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') {
      event.preventDefault();
      move(-1);
    } else if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      launch();
    }
  });

  if (window.launcher && window.launcher.onToast) {
    window.launcher.onToast(showToast);
  }

  const requestedToast = new URLSearchParams(window.location.search).get('toast');
  if (requestedToast) showToast(requestedToast);

  build();
})();
