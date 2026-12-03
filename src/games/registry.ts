// Every scoring module in the app. To add a game: make a folder under src/games with a Svelte
// component that fills the screen (it gets `onexit`), then list it here. Modules load on demand.

import type { Component } from 'svelte';

export type Game = {
  id: string;
  name: string;
  blurb: string;
  players: string;
  /** Home-screen card colours, taken from the game's own look. */
  bg: string;
  ink: string;
  emoji: string;
  load: () => Promise<{ default: Component<{ onexit: () => void }> }>;
};

export const GAMES: Game[] = [
  {
    id: 'harmonies',
    name: 'Harmonies',
    blurb: 'End-of-game score pad: animal cards, trees, mountains, fields, buildings and water.',
    players: '1–4 players',
    bg: '#efe4cc',
    ink: '#4a3a28',
    emoji: '🦊',
    load: () => import('./harmonies/Harmonies.svelte'),
  },
  {
    id: 'flip7',
    name: 'Flip 7',
    blurb: 'Round-by-round totals to 200. Bust and Flip 7 keys, highest wins.',
    players: '3+ players',
    bg: '#1b2a4a',
    ink: '#ffd23f',
    emoji: '🃏',
    load: () => import('./flip7/Flip7.svelte'),
  },
  {
    id: 'tap4',
    name: 'Tap 4',
    blurb: 'Penalty points each round to 150. Tap In / Tap Out keys, lowest wins.',
    players: '2–6 players',
    bg: '#c8102e',
    ink: '#ffffff',
    emoji: '✋',
    load: () => import('./tap4/Tap4.svelte'),
  },
  {
    id: 'cardgame',
    name: 'Card Game',
    blurb: 'Any game scored in rounds: Euchre, Spades, Hearts and more. Players or teams, any target.',
    players: '2–12 players or teams',
    bg: '#1b6b3d',
    ink: '#f6f2e7',
    emoji: '♠️',
    load: () => import('./cardgame/CardGame.svelte'),
  },
];

export const gameById = (id: string) => GAMES.find((g) => g.id === id);
