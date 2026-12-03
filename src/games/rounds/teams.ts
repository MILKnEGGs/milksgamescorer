import type { Player } from '../../lib/players.svelte';

/** Partnership seating: seats 1 & 3 and 2 & 4 with four players (1 & 4, 2 & 5, 3 & 6 with six). */
export function pairTeams(players: Player[]): Player[] {
  const n = players.length / 2;
  return players.slice(0, n).map((a, i) => {
    const b = players[i + n];
    return { id: `team:${a.id}+${b.id}`, name: `${a.name} & ${b.name}`, color: a.color };
  });
}
