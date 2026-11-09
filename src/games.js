'use strict';

const LAUNCHER_ORIGIN = 'http://127.0.0.1:8941';
const BUTTERFLY_URL = 'http://127.0.0.1:8940/';

const GAMES = Object.freeze([
  Object.freeze({
    id: 'butterfly',
    title: 'Butterfly Garden',
    spoken: 'Butterfly Garden',
    url: BUTTERFLY_URL,
    accent: '#2f7d4f',
    accentEnd: '#a5d8b6',
    glyph: '🦋',
    ink: '#ffffff',
    kind: 'server',
  }),
  Object.freeze({
    id: 'penelope',
    title: 'Penelope the Pangolin',
    spoken: 'Penelope the Pangolin',
    url: `${LAUNCHER_ORIGIN}/games/penelope/`,
    accent: '#77874a',
    accentEnd: '#e9e1c2',
    glyph: '🐾',
    ink: '#3f3a24',
    kind: 'static',
  }),
  Object.freeze({
    id: 'strawberry',
    title: "Charlotte's Strawberry Farm",
    spoken: "Charlotte's Strawberry Farm",
    url: `${LAUNCHER_ORIGIN}/games/strawberry/`,
    accent: '#d94f5c',
    accentEnd: '#f0a58f',
    glyph: '🍓',
    ink: '#ffffff',
    kind: 'static',
  }),
]);

function resolveGame(id) {
  if (typeof id !== 'string') return null;
  return GAMES.find((game) => game.id === id) ?? null;
}

function filterAvailable(games, fileFor, exists) {
  return games.filter((game) => game.kind === 'server' || exists(fileFor(game)));
}

module.exports = { GAMES, resolveGame, filterAvailable, LAUNCHER_ORIGIN, BUTTERFLY_URL };
