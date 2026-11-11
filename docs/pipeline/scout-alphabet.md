# Scout — Alphabet Game (`~/repos/Alphabet Game`)

Read-only audit. Every claim cites file:line. Numbers counted from disk.

## 1. What it is

- **Entry file:** `alphabet game.html` — 988 lines, 48,486 bytes, single self-contained file (`alphabet game.html:1-988`). Game logic in one inline `<script>` (`:210-988`).
- **Starts:** no build step. `file://` open, or `python3 -m http.server` per `README.md:30-40`. A Netlify deploy shim exists: `netlify.toml:1-7` publishes `.` and rewrites `/` → `/alphabet game.html`; `.netlify/state.json` pins siteId `29f3a3b3-…` (a live deploy exists or did).
- **Not bigger than the handover says.** `backend/src/` is an **empty directory** (`ls backend/src` → no entries). `mobile/` contains only `.DS_Store` and `mobile/features/letter-recognition.feature` (BDD prose, no runner). `scripts/` is **empty**. The "production app" is documentation only — no source, no `package.json` anywhere.
- **Git:** repo at `origin https://github.com/dentonnn/vocab-learning-app.git`, 5 commits, last `84db0ef5 docs: Improve README for public GitHub audience`. Public GitHub repo.
- **Yes, it is a Poe export.** `alphabet game.html:1` carries `<meta name="x-poe-datastore-behavior" content="local_only">` and a Poe-generated CSP allow-list; `alphabet game.html:99` loads Poe's preview shim `https://puc.poecdn.net/authenticated_preview_page/syncedState.….js`.

## 2. The speech dependency (the blocking question)

**Recognition (the blocker).** `const Rec = window.SpeechRecognition || window.webkitSpeechRecognition;` (`:500`), session config `continuous=true` (`:505-512`). All scoring runs through one path: `recog.onresult` → `evaluateTranscripts()` (`:514-535` → `:820`) → `onCorrect`/`onIncorrect` (`:860`, `:874`). There is **no other caller** of those functions.

**Synthesis (not the blocker).** `speakLetter()` (`:474-495`), guarded by `if(!("speechSynthesis" in window)){ toast("Speech playback not supported."); return; }` (`:474`) — degrades cleanly. `getUserMedia`/`AudioContext` used for the volume meter and permission flow (`:573-609`), all inside try/catch returning false (`:611-614`).

**What happens when `SpeechRecognition` is absent:** the page **loads and renders normally** — init is unconditional (`:946-948`: `buildGrid(); showLetter(); updateScore();`), and `recog` is only constructed under `if(recognitionSupported)` (`:503`). The user sees letter "A", the A–Z grid, score 0-0, and a diagnostics panel reading `browser SpeechRecognition: missing` (`:952`). Pressing **Space** or clicking *Click to Speak* hits `activateListening()` → `toast("SpeechRecognition not supported — try Chrome or Edge.")` and prints `❌ Speech recognition not available!` in `#result` (`:725-729`). Arrow keys still move between letters (`:795-804`). So it **does not fail to start; it degrades to a letter-flipping flashcard with a dead "speak" affordance**. The launcher README's phrasing ("unplayable") is accurate for the *game loop*, not for *startup*.

**Keyboard-only fallback: feasible without a rewrite — S.** The scoring entry points are `onCorrect(heard, confidence)` / `onIncorrect(heard, confidence)` (`:860`, `:874`); they take a string and a number and touch only DOM. A ~30-40 LOC branch in the existing document `keydown` handler (`:795`) that matches `e.key` against `currentLetter()` and calls `onIncorrect`/`onCorrect` with a synthesised transcript reuses the whole feedback, grid, score and auto-advance pipeline unchanged. Content (141 words, 139 emoji) is already written (`:224-310`). Caveat to handle: Space is bound to the mic toggle (`:799-803`) and Right-arrow to advance (`:796`), so letter keys A–Z (plus `-` for `x-ray`) are free — no conflict.

**Verdict: `degradable`, repair = S.** Not blocked-hard: nothing else depends on the mic, and the missing capability is one function frontier. But **as shipped it is 100% unplayable in Electron** — there is no scoring path at all without `SpeechRecognition`.

## 3. Input

- Keyboard today: `ArrowRight` → next, `ArrowLeft` → previous, `Space` → mic on/off (`alphabet game.html:795-804`). Grid tiles are `tabIndex=0` with Enter/Space activation (`:377`). **None of these score.**
- Mouse: Next, Shuffle, Reset, mode tabs, case toggle, auto-next toggle, picture toggle, mic modal Grant/Cancel (`:664-680`, `:785-791`, `:940-941`).
- Touch: same as mouse (no gesture handlers). Mic: yes, central.
- **Keyboard-alone today: NO** — you can browse the alphabet but never earn a checkmark, so the loop is unreachable.
- Extra finding: the *Auto-Next* checkbox (`:789`, `:119`) sets `state.autoNext`, which is **never read**; `onCorrect` always advances after 1200 ms (`:872`). Cosmetic control.

## 4. Offline

Only one external reference: `alphabet game.html:99`, the Poe shim on `puc.poecdn.net`. It is a script tag with no `onerror` fallback; offline it simply fails to load and the app continues (all game code is inline, `:210-988`). No `<link>`, no `<img>`, no `fetch`/`XHR`, no webfonts, no `@import` — `grep` returns nothing for these. CSP meta at `:1` is a permissive Poe allow-list (cdnjs, jsdelivr, fonts.googleapis, poecdn, …) — over-broad but with no runtime effect since nothing external is fetched. Local fonts only (`system-ui` stack, `:14`).
**Verdict: renders fully offline from `file://`; strip `:99` during the revamp (S).** This corroborates the launcher design doc's "Poe preview shim is inert offline".

## 5. Persistence

**NONE.** Zero hits for `localStorage`, `sessionStorage`, `indexedDB`. Progress (`state.status`, `state.good/bad`, `:316`) is in-memory only and resets on reload. The BDD scenario "mastery should persist after app restart" (`mobile/features/letter-recognition.feature`, Progress Tracking section) is **not implemented**.

## 6. Content / structure

987 lines the file; ~780 of those are the inline script. Letters mode: A–Z, uppercase/lowercase toggle (`:310`), phonetic map with 55 entries (`:811-818`). Words mode: 141 words across all 26 initial letters, 139 emoji pictures (`:224-310`), balanced 40-word subset per round (`:452-470`). Progression: sequential index with wrap-around (`:422`), status grid done/fail (`:383-392`), success overlay + 1.2 s auto-advance (`:860-872`). No levels, no end state, no celebration — the alphabet just loops (`:422`), contradicting the BDD "Complete full alphabet" scenario.

## 7. Tests / automation / docs

- **Automation: none.** No `package.json`, no test runner, no CI (`.github/` absent), `scripts/` empty. The Gherkin file is unexecuted prose (~60 scenarios, no step definitions).
- Docs are substantial but aspirational: `README.md` (178 lines), `docs/specs/PRD.md` (383), `docs/specs/TSD.md` (1380), 11 planning docs, `docs/architecture/auth-sequence.mmd`, `docs/ai-notes/daily/2025-10-02-summary.md` (last touched Oct 2025). `CLAUDE.md` (14.8 KB) describes a React Native + Node app that does not exist.
- `.claude/settings.local.json` grants bash mkdir/cp/git permissions only.

## 8. Gaps to the bar, and the revamp path

The bar (from `~/charlottes-games/README.md:51`): *starts offline, playable from the keyboard alone, no reading required.*

| Dimension | Current | Target | Task | Effort |
|---|---|---|---|---|
| Keyboard play loop | Navigate only; scoring requires mic (`:514-535`) | A–Z keys answer the shown letter | Add keyed branch in `:795` → `onCorrect`/`onIncorrect` | S |
| Speech dependency | `SpeechRecognition` gates all scoring (`:500`, `:727`) | Optional enhancement | Make mic opt-in; default keyboard; hide mic UI when unsupported | S |
| Reading load | Hint text "Say the letter you see!" (`:404`); words mode requires reading (`:224`) | Zero-reading | Drop hint text (TTS already speaks the letter, `:474`); letters-first default | S |
| Offline purity | Poe shim + permissive CSP (`:1`, `:99`) | No external refs | Delete `:99`; tighten CSP to `'self' 'unsafe-inline'` | S |
| Persistence | None (`:316`) | Letter progress survives quit | `localStorage` key e.g. `alphabet.progress` | S |
| Mouse-only controls | Mic modal, toggles (`:664-680`) | Keyboard reachable or removed | Hide modal/toggles in keyboard mode | S |
| Polish | Diagnostics panel + Auto-Next dead toggle visible (`:184-191`, `:789`) | Child-facing | Hide diagnostics behind a key, fix or remove auto-next | S |
| Words mode | 141 words, needs reading | Optional/deferred | Ship letters mode only for v1 | — |

**Top 5, in order:**
1. Keyboard answer path (`:795`) wired to `onCorrect`/`onIncorrect`.
2. Make mic optional; default keyboard; hide mic/modal/diagnostics when `recognitionSupported === false` (`:500`, `:727`).
3. Delete the Poe shim (`:99`) and tighten CSP (`:1`).
4. Remove reading prompts; keep TTS as the question (`:400-410`, `:474`).
5. `localStorage` progress (`:316`) + fix or delete Auto-Next (`:789`, `:872`).

**Recommendation: REVAMP — worth it, S total (est. one focused session, <150 LOC net).** The asset is real: 141 words, 139 emoji, a complete phonetic map, and a working scoring/feedback pipeline. Nothing must be rewritten; the only true defect is a single gated function frontier plus one dead script tag. Retiring it would throw away the only reading-adjacent game in the set and the only one with a ready-made vocabulary corpus. Caveat on scope: after the revamp it is a *letter-and-word flashcard with keyed answers*, not a voice game — and it becomes the one tile a 4-year-old plays by pressing a key rather than moving, so it should be judged against the launcher's movement-game siblings, not adopted silently.

**UNVERIFIED:** whether `speechSynthesis` produces audio inside the launcher's Electron build (launcher's own spike, `docs/superpowers/plans/2026-11-09-charlottes-games-launcher.md:111-123`, is still open) — if silent, the letter prompt must come from the `say` IPC shim; the game itself needs no change for that.
