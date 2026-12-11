export interface DeliveryType {
  name: string;
  emoji: string;
  durationMs: number;
  tag: string;
}

export const DELIVERIES: DeliveryType[] = [
  { name: 'Half-Volley Lollipop', emoji: '🍭', durationMs: 1580, tag: 'MEDIUM' },
  { name: 'Underarm Spin', emoji: '🌀', durationMs: 1820, tag: 'SLOW' },
  { name: 'Taped Cosco Fastball', emoji: '⚡', durationMs: 1320, tag: 'FAST' },
  { name: 'Bouncer Off Brick', emoji: '🧱', durationMs: 1460, tag: 'TRICKY' },
];

export interface GullyRank {
  minRuns: number;
  title: string;
  emoji: string;
  roast: string;
  color: string;
}

export const GULLY_RANKS: GullyRank[] = [
  {
    minRuns: 0,
    title: 'Permanent Wicketkeeper / Fielder',
    emoji: '🧤',
    roast: 'You only got batting because you brought the Cosco ball.',
    color: '#EF4444',
  },
  {
    minRuns: 10,
    title: 'Colony Tailender',
    emoji: '🏏',
    roast: 'Survived on tip-and-run singles and shouting "TRIAL BALL!"',
    color: '#F59E0B',
  },
  {
    minRuns: 24,
    title: 'Gully Tendulkar',
    emoji: '🔥',
    roast: 'Kids from the next sector came to watch your lofted drives!',
    color: '#3B82F6',
  },
  {
    minRuns: 45,
    title: 'Sharma Uncle’s #1 Enemy',
    emoji: '👑',
    roast: 'Legendary innings! Society passed a ban on tennis-ball cricket after this.',
    color: '#10B981',
  },
];

export function getGullyRank(runs: number): GullyRank {
  let matched = GULLY_RANKS[0];
  for (const r of GULLY_RANKS) {
    if (runs >= r.minRuns) matched = r;
  }
  return matched;
}
