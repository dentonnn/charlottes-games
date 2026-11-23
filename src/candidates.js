'use strict';

// Games that are not launcher-ready yet. Nothing here may render: the hub reads `games.js` only,
// and `tests/candidates.test.mjs` fails if any shipped surface mentions this module.
//
// The pipeline in docs/pipeline/README.md owns the `status` and `stage` values. Update this file at
// P1.0 (home), P1.1 (audit), P2.1 (promote — delete the entry) and whenever a game regresses.

const CANDIDATE_STATUSES = Object.freeze([
  'needs-home', // exists as a loose file or folder, no project home
  'queued', // has a home and an audit; waiting for the grill (P1.2)
  'revamping', // P1.5 build in progress
  'verifying', // P1.6/P1.7 — built, proving itself, or regressed after promotion
  'launcher-ready', // P1.8 ticked, awaiting P2.1 promotion
]);

const CANDIDATES = Object.freeze([
  Object.freeze({
    id: 'alligator',
    title: 'Alligator Ice Cream',
    status: 'needs-home',
    stage: 'P1.0',
    home: null,
    source: '~/Desktop/Alligator Ice cream poe-preview.html',
    blocker: 'Untracked single file with no project home; keyboard start unverified.',
    doc: 'docs/pipeline/games/alligator.md',
  }),
  Object.freeze({
    id: 'alphabet',
    title: 'Alphabet Game',
    status: 'queued',
    stage: 'P1.1',
    home: '~/repos/Alphabet Game',
    source: 'alphabet game.html',
    blocker:
      'Every scoring path runs through SpeechRecognition, which Electron lacks; a keyed answer path is an S repair (audited).',
    doc: 'docs/pipeline/games/alphabet.md',
  }),
]);

function candidateById(id) {
  if (typeof id !== 'string') return null;
  return CANDIDATES.find((candidate) => candidate.id === id) ?? null;
}

function candidatesAtStage(stage) {
  if (typeof stage !== 'string') return [];
  return CANDIDATES.filter((candidate) => candidate.stage === stage);
}

module.exports = { CANDIDATES, CANDIDATE_STATUSES, candidateById, candidatesAtStage };
