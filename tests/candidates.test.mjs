import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { CANDIDATES, CANDIDATE_STATUSES, candidateById, candidatesAtStage } from '../src/candidates.js';
import { GAMES } from '../src/games.js';

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));

test('every candidate carries the fields the pipeline needs', () => {
  for (const candidate of CANDIDATES) {
    assert.match(candidate.id, /^[a-z][a-z0-9-]*$/, `${candidate.id} is not a usable id`);
    assert.ok(candidate.title.length > 0);
    assert.ok(CANDIDATE_STATUSES.includes(candidate.status), `${candidate.id} has an unknown status`);
    assert.match(candidate.stage, /^P[12]\.\d$/, `${candidate.id} is not at a pipeline stage`);
    assert.ok(candidate.blocker.length > 0, `${candidate.id} must name its blocker`);
    assert.match(candidate.doc, /^docs\/pipeline\/games\/.+\.md$/);
  }
});

test('candidate ids are unique', () => {
  assert.equal(new Set(CANDIDATES.map((c) => c.id)).size, CANDIDATES.length);
});

test('no candidate is also in the manifest', () => {
  const shipped = new Set(GAMES.map((game) => game.id));
  for (const candidate of CANDIDATES) {
    assert.ok(!shipped.has(candidate.id), `${candidate.id} must leave candidates.js when promoted`);
  }
});

test('needs-home candidates cannot claim a home', () => {
  for (const candidate of CANDIDATES) {
    if (candidate.status === 'needs-home') assert.equal(candidate.home, null);
    else assert.ok(candidate.home, `${candidate.id} is ${candidate.status} but has no home`);
  }
});

test('every candidate doc exists', () => {
  for (const candidate of CANDIDATES) {
    assert.ok(fs.existsSync(path.join(root, candidate.doc)), `${candidate.doc} is missing`);
  }
});

test('stage queries cover every candidate and never leak across stages', () => {
  const stages = [...new Set(CANDIDATES.map((candidate) => candidate.stage))];
  const union = stages
    .flatMap((stage) => candidatesAtStage(stage).map((candidate) => candidate.id))
    .sort();
  assert.deepEqual(union, CANDIDATES.map((candidate) => candidate.id).sort());
  for (const stage of stages) {
    for (const candidate of candidatesAtStage(stage)) assert.equal(candidate.stage, stage);
  }
});

test('shipped surfaces never read the candidate registry', () => {
  const surfaces = ['src/main.js', 'src/server.js', 'src/games.js', 'hub/hub.js'];
  for (const surface of surfaces) {
    const source = fs.readFileSync(path.join(root, surface), 'utf8');
    assert.ok(!/candidates/i.test(source), `${surface} must not import the candidate registry`);
  }
});

test('lookups are total and defensive', () => {
  assert.equal(candidateById('alligator').id, 'alligator');
  assert.equal(candidateById('butterfly'), null);
  assert.equal(candidateById(undefined), null);
  assert.equal(candidateById('../../etc/passwd'), null);
  assert.deepEqual(candidatesAtStage('P1.0').map((c) => c.id), ['alligator']);
  assert.deepEqual(candidatesAtStage('P9.9'), []);
  assert.deepEqual(candidatesAtStage(null), []);
});
