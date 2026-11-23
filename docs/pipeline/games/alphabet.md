# Game: Alphabet Game

**Home:** `~/repos/Alphabet Game` (public repo `dentonnn/vocab-learning-app`, 5 commits)
**Entry:** `alphabet game.html` — 988 lines, 48 KB, self-contained
**Status:** `queued` · **Stage:** P1.1 audit complete, waiting on P1.2 grill
**Legend in the launcher:** absent (this is correct until P1.8)

## As-is facts

| Dimension | Current |
|---|---|
| Input | Arrows browse letters; Space toggles the mic. **No key scores anything.** |
| Speech | `SpeechRecognition` is the only scoring path (`:500`, `:514-535`). `speechSynthesis` is used for the prompt and degrades cleanly (`:474`). |
| Offline | One external script, Poe's preview shim (`:99`); inert offline. Permissive Poe CSP at `:1`. |
| Persistence | None. Progress is in-memory only. |
| Content | 26 letters, 141 words, 139 emoji, 55-entry phonetic map — a real corpus. |
| Tests | None. No `package.json`, no runner. `mobile/features/letter-recognition.feature` is unexecuted Gherkin prose. |
| Docs | Substantial but aspirational: `docs/specs/TSD.md` (1,380 lines), `CLAUDE.md` (14.8 KB) describing a React Native app that does not exist. `backend/src/` is empty. |

## The blocker, judged

Recorded as "unplayable in Electron". The audit softens that:

- The page **loads and renders** without `SpeechRecognition`. It degrades to a flashcard with a dead mic button.
- The game loop is genuinely unreachable, because `onCorrect`/`onIncorrect` (`:860`, `:874`) have exactly one caller — `recog.onresult`.
- A keyed answer path reusing those two functions is **~30-40 lines** in the existing `keydown` handler (`:795`). A–Z and `-` (for "x-ray") are free; Space and arrows are already bound.

So: **repairable in S effort, not blocked-hard.** The launcher's exclusion stays correct until that repair lands.

## Revamp tasks, in order

1. Keyboard answer path → `onCorrect`/`onIncorrect`.
2. Make the mic opt-in; default to keyboard; hide mic, modal, and diagnostics when unsupported.
3. Delete the Poe shim (`:99`) and tighten the CSP to `'self' 'unsafe-inline'`.
4. Remove reading prompts; TTS asks the question.
5. `localStorage` progress + fix or delete the dead Auto-Next toggle.

## Open questions for the grill (P1.2)

1. **Identity.** After the repair this is a letter-and-word flashcard, not a voice game. Is that still the game you want in the set? It is the only one played by *pressing a letter* rather than *moving*.
2. **Scope.** Letters only for v1 (words mode requires reading), or keep words mode behind a parent toggle?
3. **Voice.** Does `speechSynthesis` actually produce audio inside the packaged Electron app? The launcher's own speech spike is still open on this. If it is silent, the prompt needs the `say` IPC shim.
4. **Home.** Keep `~/repos/Alphabet Game` with its aspirational docs, or start a clean repo and carry only the HTML plus the word corpus?
5. **Retire test.** If the revamp produces a game she presses once and abandons, retire it rather than promote it. What would make that call easy to read afterwards?

## Evidence

- Audit: [`../scout-alphabet.md`](../scout-alphabet.md) — every claim with file:line.
- Benchmark: [`../benchmark.md`](../benchmark.md).
