import { MicroGameMeta, RoundRecord } from '../types';

export const MICRO_GAMES: MicroGameMeta[] = [
  {
    id: 'boiling-milk',
    emoji: '🥛',
    title: 'Ubalta Doodh',
    command: 'TURN OFF THE GAS!',
    hint: 'Wait for the boil, then slam OFF before it spills!',
    durationMs: 6500,
    accent: '#EF4444',
    bgTint: '#FFF1F2',
  },
  {
    id: 'papa-coming',
    emoji: '📚',
    title: 'Papa Aa Gaye!',
    command: 'PRETEND TO STUDY!',
    hint: 'Hide all 3 distractions before Papa opens the door!',
    durationMs: 5600,
    accent: '#3B82F6',
    bgTint: '#EFF6FF',
  },
  {
    id: 'water-motor',
    emoji: '🚿',
    title: 'Motor Band Karo!',
    command: 'STOP AT GREEN ZONE!',
    hint: 'Flip MCB OFF between 75% and 100% before overflow!',
    durationMs: 6200,
    accent: '#0EA5E9',
    bgTint: '#F0F9FF',
  },
  {
    id: 'chappal-dodge',
    emoji: '🩴',
    title: 'Flying Chappal!',
    command: 'DODGE MUMMY’S AIM!',
    hint: 'Move Left / Right to dodge incoming Paragon missiles!',
    durationMs: 6200,
    accent: '#2563EB',
    bgTint: '#EEF2FF',
  },
  {
    id: 'free-dhaniya',
    emoji: '🌿',
    title: 'Free Dhaniya!',
    command: 'DEMAND FREE DHANIYA!',
    hint: 'Mash the haggle button until Bhaiya gives in!',
    durationMs: 5400,
    accent: '#10B981',
    bgTint: '#ECFDF5',
  },
  {
    id: 'tv-signal',
    emoji: '📺',
    title: 'Fix The Signal!',
    command: 'TUNE THE ANTENNA!',
    hint: 'Slide to 100% HD clarity during India vs Pak last ball!',
    durationMs: 6400,
    accent: '#8B5CF6',
    bgTint: '#F5F3FF',
  },
  {
    id: 'ac-thermostat',
    emoji: '❄️',
    title: 'Papa’s AC Police',
    command: 'SET AC TO 24°C + FAN!',
    hint: 'Tap + to exact 24°C and turn ON Ceiling Fan!',
    durationMs: 5800,
    accent: '#06B6D4',
    bgTint: '#ECFEFF',
  },
  {
    id: 'rishtedaar-dodge',
    emoji: '💍',
    title: 'Shaadi Survival',
    command: 'DODGE RISHTEDAAR!',
    hint: 'Tap nosy Uncles & Aunties — DON’T block Gulab Jamun!',
    durationMs: 6200,
    accent: '#EC4899',
    bgTint: '#FDF2F8',
  },
];

export interface DesiRank {
  minScore: number;
  title: string;
  badge: string;
  roast: string;
  color: string;
}

export const DESI_RANKS: DesiRank[] = [
  {
    minScore: 0,
    title: 'Disowned By Colony',
    badge: '😭',
    roast: 'Mummy already called Mausi to complain about you.',
    color: '#EF4444',
  },
  {
    minScore: 3,
    title: 'Certified Backbencher',
    badge: '🎒',
    roast: 'Survived on pure luck and "kal se pakka padhunga."',
    color: '#F97316',
  },
  {
    minScore: 6,
    title: 'Middle-Class Survivor',
    badge: '🫖',
    roast: 'Knows when to switch off the fan AND the geyser.',
    color: '#EAB308',
  },
  {
    minScore: 10,
    title: 'Mummy’s Favorite (Today)',
    badge: '👑',
    roast: 'Rare achievement! You get extra ghee on your roti tonight.',
    color: '#10B981',
  },
  {
    minScore: 15,
    title: 'Sharmaji’s Worst Nightmare',
    badge: '🔥',
    roast: 'Sharmaji’s son is currently crying in the corner.',
    color: '#3B82F6',
  },
  {
    minScore: 22,
    title: 'Supreme Sanskaari God',
    badge: '⚡',
    roast: 'Even Indian Uncles touch YOUR feet at weddings.',
    color: '#8B5CF6',
  },
];

export function getRankForScore(score: number): DesiRank {
  let matched = DESI_RANKS[0];
  for (const rank of DESI_RANKS) {
    if (score >= rank.minScore) matched = rank;
  }
  return matched;
}

export const WIN_QUIPS = [
  'Mummy is mildly impressed (rare)!',
  '10/10 Sanskaar! Extra ghee tonight.',
  'Sharmaji ka beta is sweating.',
  'Peak Indian survival instincts!',
  'Certified 90s Kid reflexes!',
  'Log kya kahenge? "Wah beta!"',
];

export function pickRandom<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

export function buildShareText(score: number, bestStreak: number, history: RoundRecord[]): string {
  const rank = getRankForScore(score);
  const grid = history
    .map((r) => `${r.emoji}${r.won ? '✅' : '❌'}`)
    .join(' ');
  return [
    `🩴 desi.fun — Survive Indian Home`,
    `Score: ${score} | Streak: ${bestStreak} | Rank: ${rank.badge} ${rank.title}`,
    grid,
    `Can you beat my Sanskaar score? Play on desi.fun`,
  ].join('\n');
}
