import { commonRecords, stat, type RecordDef } from '../../lib/records';

const cat = (id: string, label: string, emoji: string, highlight = false): RecordDef => ({
  id, kind: 'player', label, emoji, best: 'high', highlight, min: 1, value: stat(id),
});

export const HARMONIES_RECORDS: RecordDef[] = [
  ...commonRecords(false),
  cat('animals', 'Most animal points', '🦊', true),
  { id: 'animalCards', kind: 'player', label: 'Most animal cards scored', emoji: '🃏', best: 'high', min: 1, value: stat('animalCards') },
  cat('trees', 'Most tree points', '🌳', true),
  cat('mountains', 'Most mountain points', '⛰️'),
  cat('fields', 'Most field points', '🌾'),
  cat('buildings', 'Most building points', '🏠'),
  cat('water', 'Most water points', '💧'),
  cat('spirit', 'Most spirit points', '✨'),
  { id: 'rounded', kind: 'player', label: 'Well rounded (every landscape scored)', emoji: '🌈', best: 'high', value: (g) => (g.row.stats?.allScored ? g.row.score : null) },
];
