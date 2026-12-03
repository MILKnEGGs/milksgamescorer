// Saved players, shared by every game. A game session keeps its own copy of the name and
// colour, so renaming someone later doesn't rewrite old results.

import { persisted, uid } from './persisted.svelte';

export type Player = { id: string; name: string; color: string };

export const PALETTE = [
  '#e4572e', '#2e86de', '#27ae60', '#f1c40f', '#8e44ad', '#e67e22',
  '#16a085', '#e84393', '#6c5ce7', '#795548', '#00b8d4', '#7f8c8d',
];

export const players = persisted('players', () => ({ list: [] as Player[] }));

export function addPlayer(name: string): Player {
  const clean = name.trim().slice(0, 24);
  const existing = players.list.find((p) => p.name.toLowerCase() === clean.toLowerCase());
  if (existing) return existing;
  const used = new Set(players.list.map((p) => p.color));
  const color = PALETTE.find((c) => !used.has(c)) ?? PALETTE[players.list.length % PALETTE.length];
  const p = { id: uid(), name: clean, color };
  players.list.push(p);
  return p;
}

export function removePlayer(id: string) {
  players.list = players.list.filter((p) => p.id !== id);
}

export const playerById = (id: string) => players.list.find((p) => p.id === id);
