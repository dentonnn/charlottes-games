# Speech synthesis spike — 9 Nov 2026

**Question:** can the hub speak game names with `speechSynthesis` inside Electron, or does it need a `say`-backed IPC shim?

**Method:** Playwright Electron launch → `window.speechSynthesis.getVoices()` immediately and after 500 ms.

**Observed (Electron 45.2.3, macOS, Node 22):**

- `'speechSynthesis' in window` → `true`
- voices immediately → `0`
- voices after 500 ms → `181`

**Verdict:** use `speechSynthesis` in the hub. Voices load asynchronously, so the hub waits for `voiceschanged` when the list is empty. The `say` shim stays unnecessary; Penelope's own narration also uses the same API and is unaffected.
