import { commonRecords, stat, type RecordDef } from '../../lib/records';

const fewestRounds: RecordDef = {
  id: 'fewestRounds', kind: 'player', label: 'Fewest rounds to win', emoji: '⚡', best: 'low', unit: ' rounds', min: 1,
  value: (g) => (g.won ? g.row.stats?.rounds : null),
};

export const FLIP7_RECORDS: RecordDef[] = [
  ...commonRecords(false),
  { id: 'bestRound', kind: 'player', label: 'Best single round', emoji: '🚀', best: 'high', highlight: true, value: stat('maxRound') },
  { id: 'flip7s', kind: 'player', label: 'Most Flip 7s in a game', emoji: '7️⃣', best: 'high', min: 1, value: stat('flip7s') },
  { id: 'busts', kind: 'player', label: 'Most busts in a game', emoji: '💥', best: 'high', highlight: true, min: 1, unit: ' busts', value: stat('busts') },
  fewestRounds,
];

export const TAP4_RECORDS: RecordDef[] = [
  ...commonRecords(true),
  { id: 'outs', kind: 'player', label: 'Most rounds going out', emoji: '✋', best: 'high', highlight: true, min: 1, unit: ' rounds', value: stat('zeroRounds') },
  { id: 'worstRound', kind: 'player', label: 'Worst single round', emoji: '😵', best: 'high', highlight: true, value: stat('maxRound') },
  fewestRounds,
];

export const cardRecords = (lowWins: boolean): RecordDef[] => [
  ...commonRecords(lowWins),
  { id: 'bestRound', kind: 'player', label: 'Best single round', emoji: '🚀', best: lowWins ? 'low' : 'high', highlight: true, value: stat(lowWins ? 'minRound' : 'maxRound') },
  { id: 'worstRound', kind: 'player', label: 'Worst single round', emoji: '😵', best: lowWins ? 'high' : 'low', highlight: true, value: stat(lowWins ? 'maxRound' : 'minRound') },
  fewestRounds,
];
