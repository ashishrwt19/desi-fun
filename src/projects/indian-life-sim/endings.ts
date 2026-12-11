import { LifeEnding, LifeStats, StatKey } from './types';

export const STAT_META: Record<
  StatKey,
  { label: string; emoji: string; color: string; bg: string }
> = {
  health: { label: 'Health', emoji: '❤️', color: '#EF4444', bg: '#FEE2E2' },
  wealth: { label: 'Wealth', emoji: '💰', color: '#10B981', bg: '#D1FAE5' },
  family: { label: 'Family', emoji: '👨‍👩‍👧', color: '#F59E0B', bg: '#FEF3C7' },
  joy: { label: 'Joy', emoji: '😄', color: '#3B82F6', bg: '#DBEAFE' },
};

export const STAGE_THEMES = {
  baby: { label: 'Infancy', bg: 'linear-gradient(135deg, #FFFBEB 0%, #FEF3C7 100%)', accent: '#F59E0B' },
  childhood: { label: 'Childhood', bg: 'linear-gradient(135deg, #EFF6FF 0%, #DBEAFE 100%)', accent: '#3B82F6' },
  teen: { label: 'Boards Era', bg: 'linear-gradient(135deg, #FDF2F8 0%, #FCE7F3 100%)', accent: '#EC4899' },
  college: { label: 'College Days', bg: 'linear-gradient(135deg, #F5F3FF 0%, #EDE9FE 100%)', accent: '#8B5CF6' },
  hustle: { label: 'Career & Shaadi', bg: 'linear-gradient(135deg, #ECFDF5 0%, #D1FAE5 100%)', accent: '#10B981' },
  midlife: { label: 'Midlife Chaos', bg: 'linear-gradient(135deg, #FFF7ED 0%, #FFEDD5 100%)', accent: '#EA580C' },
  golden: { label: 'Golden Years', bg: 'linear-gradient(135deg, #FEFCE8 0%, #FDE68A 100%)', accent: '#CA8A04' },
};

export const LIFE_ENDINGS: LifeEnding[] = [
  // === 4 YOUTH & EARLY PLOT-TWIST ENDINGS ===
  {
    id: 'kasol-maggi',
    group: 'youth',
    emoji: '🎸',
    title: 'Kasol Maggi Café Legend',
    subtitle: 'Dropped out & moved to the Himalayas',
    epilogue:
      'You ditched semester exams, opened "Pahadi Cheese Maggi & Acoustic Vibes" in Kasol, and now tourists pay ₹280 for a ₹14 packet. Peak peace.',
    hint: 'Age 19: Drop out for the mountains',
    color: '#059669',
    bg: '#D1FAE5',
  },
  {
    id: 'esports-crorepati',
    group: 'youth',
    emoji: '🎮',
    title: 'Accidental eSports Crorepati',
    subtitle: '“Mobile chalane se ghar nahi chalta” — Proven Wrong',
    epilogue:
      'You skipped engineering coaching, won ₹4 Crore at an international gaming tournament, and Papa immediately asked if you can coach your cousin.',
    hint: 'Age 17: Go all-in on pro gaming',
    color: '#7C3AED',
    bg: '#EDE9FE',
  },
  {
    id: 'gully-ranji',
    group: 'youth',
    emoji: '🏏',
    title: 'Ranji Cult Hero & Railways Quota',
    subtitle: 'One Tip One Hand paid off!',
    epilogue:
      'You chased leather-ball cricket instead of Kota JEE prep, scored a gritty century, and landed a permanent Indian Railways sports-quota job with a bungalow!',
    hint: 'Age 17: Choose Cricket Academy over Kota',
    color: '#2563EB',
    bg: '#DBEAFE',
  },
  {
    id: 'canada-pr',
    group: 'youth',
    emoji: '🍁',
    title: 'Brampton PR & Fake Accent',
    subtitle: 'Shoveling snow at -22°C while missing Mummy’s parathas',
    epilogue:
      'You flew straight to Toronto at 22, bought a Mustang on EMI, and now visit India once every 3 years to complain about humidity.',
    hint: 'Age 25: Take the permanent Canada PR route',
    color: '#DC2626',
    bg: '#FEE2E2',
  },

  // === 10 MIDLIFE, CAREER & FAME ENDINGS ===
  {
    id: 'shark-tank-unicorn',
    group: 'career',
    emoji: '🚀',
    title: 'Shark Tank Chai Unicorn',
    subtitle: '₹1,200 Cr valuation on kulhad + AI',
    epilogue:
      'Aman Gupta and Peyush Bansal fought over your equity on live TV. Every relative who mocked your startup now asks for an "advisor role."',
    hint: 'Age 25: Quit job & pitch your wild startup',
    color: '#059669',
    bg: '#D1FAE5',
  },
  {
    id: 'ias-collector',
    group: 'career',
    emoji: '🏛️',
    title: 'IAS Collector Saab',
    subtitle: 'Red beacon dreams & village chowk named after you',
    epilogue:
      'After 4 brutal years in Old Rajinder Nagar surviving on tiffin dal, your roll number flashed in the UPSC PDF. Relatives cried for 3 straight days.',
    hint: 'Age 25: Go full Mukherjee Nagar UPSC mode',
    color: '#B45309',
    bg: '#FEF3C7',
  },
  {
    id: 'netflix-comic',
    group: 'career',
    emoji: '🎙️',
    title: 'Sold-Out Stand-Up Legend',
    subtitle: 'Turned middle-class trauma into a Netflix Special',
    epilogue:
      'Your 60-minute special about flying Paragon chappals and Sharma Uncle hit #1 in India. Even Mummy laughed (then yelled at you backstage).',
    hint: 'Age 32: Quit corporate to do stand-up comedy',
    color: '#DB2777',
    bg: '#FCE7F3',
  },
  {
    id: 'ambani-shaadi',
    group: 'career',
    emoji: '💎',
    title: 'Married Into Billionaire Dynasty',
    subtitle: 'Rihanna performed at your Sangeet',
    epilogue:
      'A casual Shaadi.com match turned out to own 4 cement factories. You retired at 29 and spend Tuesdays choosing marble for your farmhouse.',
    hint: 'Age 28: Win Joota Chupai with high Wealth/Family or accept billionaire match',
    color: '#7C3AED',
    bg: '#EDE9FE',
  },
  {
    id: 'chit-fund-ruin',
    group: 'career',
    emoji: '📉',
    title: 'Chacha’s 21-Day Chit Fund Victim',
    subtitle: '“Paisa double” became zero overnight',
    epilogue:
      'You invested your life savings in Chacha’s "guaranteed crypto-land scheme." He vanished to Goa; you moved back into your childhood bedroom.',
    hint: 'Age 42: Crash badly in the Stock / Real Estate mini-game',
    color: '#DC2626',
    bg: '#FEE2E2',
  },
  {
    id: 'linkedin-guru',
    group: 'career',
    emoji: '💼',
    title: 'Cringe LinkedIn Thought Leader',
    subtitle: '“What my auto ride taught me about B2B SaaS”',
    epilogue:
      'You gained 400K LinkedIn followers writing one-sentence paragraphs about hustle culture. Real friends muted you, but sponsors pay ₹3 Lakh per post.',
    hint: 'Age 37: Become a full-time corporate influencer',
    color: '#0284C7',
    bg: '#E0F2FE',
  },
  {
    id: 'organic-farm',
    group: 'career',
    emoji: '🌿',
    title: 'Coorg Organic Farm Escape',
    subtitle: 'Escaped Bangalore traffic forever',
    epilogue:
      'You sold your 2BHK flat, bought 4 acres of coffee estate, and now charge stressed techies ₹18,000/night to milk cows and touch grass.',
    hint: 'Age 48: Sell city flat & start an organic farm',
    color: '#15803D',
    bg: '#DCFCE7',
  },
  {
    id: 'cool-chacha',
    group: 'career',
    emoji: '😎',
    title: 'The Rich Unmarried Cool Relative',
    subtitle: 'Zero wedding pressure, maximum nephew respect',
    epilogue:
      'You dodged every arranged marriage setup, traveled to 44 countries, and show up to Diwali handing out PS5s and mysterious life advice.',
    hint: 'Stay unmarried/independent & reach Golden Years with high Joy + Wealth',
    color: '#EA580C',
    bg: '#FFEDD5',
  },
  {
    id: 'sharmaji-adopted',
    group: 'career',
    emoji: '👑',
    title: 'Officially Adopted By Sharma Uncle',
    subtitle: 'You became the benchmark every Indian kid fears',
    epilogue:
      'With Topper marks, FAANG salary, and 100% Sanskaar, Sharma Uncle disowned his own son and framed YOUR photo in his living room.',
    hint: 'Reach Age 56+ with Wealth ≥ 85 & Family ≥ 85',
    color: '#CA8A04',
    bg: '#FEF9C3',
  },
  {
    id: 'eternal-manager',
    group: 'career',
    emoji: '☕',
    title: '40-Year Corporate Survivor',
    subtitle: 'Got a ₹999 engraved coffee mug at farewell',
    epilogue:
      'You survived 14,000 standup calls, 8 layoffs, and 300 "urgent Friday evening" emails. Retired with PF savings and an immortal Excel shortcut reflex.',
    hint: 'Reach Age 64 on the safe corporate path',
    color: '#475569',
    bg: '#F1F5F9',
  },

  // === 4 STAT-COLLAPSE ENDINGS ===
  {
    id: 'collapse-health',
    group: 'collapse',
    emoji: '🏥',
    title: 'Hospitalized By 2 AM Maggi & Stress',
    subtitle: 'Health dropped to 0%',
    epilogue:
      'Doctor prescribed 6 months of boiled dal-khichdi, zero screens, and Mummy standing beside your bed saying "Maine kaha tha na!"',
    hint: 'Let ❤️ Health hit 0%',
    color: '#EF4444',
    bg: '#FEE2E2',
  },
  {
    id: 'collapse-wealth',
    group: 'collapse',
    emoji: '🪙',
    title: 'Crushed By No-Cost EMI Debt',
    subtitle: 'Wealth dropped to 0%',
    epilogue:
      'Between an iPhone Pro Max, Bangalore rent, and ₹450 artisanal coffees, your bank balance hit ₹14.80. Back to Mummy’s home food!',
    hint: 'Let 💰 Wealth hit 0%',
    color: '#DC2626',
    bg: '#FEF2F2',
  },
  {
    id: 'collapse-family',
    group: 'collapse',
    emoji: '📵',
    title: 'Excommunicated From Family WhatsApp',
    subtitle: 'Family Love dropped to 0%',
    epilogue:
      'Mummy stopped calling, Bua Ji uninvited you from 3 weddings, and Chacha kicked you from "Sharma Parivaar Official." Quiet, lonely freedom.',
    hint: 'Let 👨‍👩‍👧 Family hit 0%',
    color: '#EA580C',
    bg: '#FFEDD5',
  },
  {
    id: 'collapse-joy',
    group: 'collapse',
    emoji: '🤯',
    title: 'Burnout Sanyas In Rishikesh',
    subtitle: 'Joy dropped to 0%',
    epilogue:
      'After pleasing society for decades, you snapped during a traffic jam, threw your work laptop into a bush, and joined an ashram for eternal silence.',
    hint: 'Let 😄 Joy hit 0%',
    color: '#6366F1',
    bg: '#EEF2FF',
  },

  // === 6 FULL-LIFE PASSING / MOKSHA ENDINGS (AGE 85+) ===
  {
    id: 'moksha-peaceful',
    group: 'moksha',
    emoji: '🕉️',
    title: 'Peaceful Moksha At Age 92',
    subtitle: 'A full, warm, legendary Indian life',
    epilogue:
      'Surrounded by 3 generations of family, you shared one final cup of adrak chai, winked at your grandkids, and peacefully ascended to Moksha.',
    hint: 'Reach Age 85 with balanced Family & Joy',
    color: '#CA8A04',
    bg: '#FEF9C3',
  },
  {
    id: 'moksha-rwa-godfather',
    group: 'moksha',
    emoji: '👴🏽',
    title: 'Immortal Colony RWA Godfather',
    subtitle: 'Passed at 89 after winning 412 parking disputes',
    epilogue:
      'The housing society erected a brass bench in your memory by Gate #2. Even kids playing gully cricket still whisper your name in fear.',
    hint: 'Reach Age 85 as RWA President / strict society elder',
    color: '#2563EB',
    bg: '#DBEAFE',
  },
  {
    id: 'moksha-dynasty',
    group: 'moksha',
    emoji: '🏰',
    title: 'Billionaire Dynasty Patriarch',
    subtitle: 'Left a ₹4,000 Cr will (relatives already fighting)',
    epilogue:
      'You lived like royalty till 90 and left a massive property portfolio — plus a hilarious secret clause giving 80% to your favorite street dog.',
    hint: 'Reach Age 85 with Wealth ≥ 80%',
    color: '#7C3AED',
    bg: '#EDE9FE',
  },
  {
    id: 'moksha-chai-immortal',
    group: 'moksha',
    emoji: '🫖',
    title: '98-Year-Old Park Walk Immortal',
    subtitle: 'Outlived 4 cardiologists on pure Haldi Doodh',
    epilogue:
      'At 98, you still beat 20-year-olds at Laughter Club at 5:30 AM and lectured doctors on why morning sunlight cures everything.',
    hint: 'Reach Age 85 with Health ≥ 80%',
    color: '#059669',
    bg: '#D1FAE5',
  },
  {
    id: 'moksha-bollywood-biopic',
    group: 'moksha',
    emoji: '🎬',
    title: 'Bollywood Made Your Biopic',
    subtitle: 'Played by a superstar before you even passed!',
    epilogue:
      'Your wild rollercoaster Indian life became a ₹500 Cr blockbuster with 4 unnecessary dance numbers. You watched the premiere with popcorn at 87!',
    hint: 'Reach Age 85 with 5+ unique Life Traits & high Joy',
    color: '#DB2777',
    bg: '#FCE7F3',
  },
  {
    id: 'moksha-reincarnated-sharma',
    group: 'moksha',
    emoji: '🌈',
    title: 'Reincarnated As Sharmaji’s Next Son',
    subtitle: 'The ultimate cosmic Indian plot twist (100% Karma)',
    epilogue:
      'At the gates of heaven, Chitragupta checked your stellar all-round stats and rewarded you with rebirth… as the next generation’s Sharmaji Ka Beta!',
    hint: 'Reach Age 85 with ALL 4 stats ≥ 65%',
    color: '#9333EA',
    bg: '#F3E8FF',
  },
];

export function getLifeEndingById(id: string): LifeEnding {
  return LIFE_ENDINGS.find((e) => e.id === id) || LIFE_ENDINGS[0];
}

export function checkCollapseEnding(stats: LifeStats): LifeEnding | null {
  if (stats.health <= 0) return getLifeEndingById('collapse-health');
  if (stats.wealth <= 0) return getLifeEndingById('collapse-wealth');
  if (stats.family <= 0) return getLifeEndingById('collapse-family');
  if (stats.joy <= 0) return getLifeEndingById('collapse-joy');
  return null;
}

export function resolveFinalPassingEnding(
  stats: LifeStats,
  traits: string[]
): LifeEnding {
  // Ultimate secret all-rounder karma ending!
  if (stats.health >= 65 && stats.wealth >= 65 && stats.family >= 65 && stats.joy >= 65) {
    return getLifeEndingById('moksha-reincarnated-sharma');
  }
  if (traits.includes('RWA President')) {
    return getLifeEndingById('moksha-rwa-godfather');
  }
  if (traits.includes('Cool Unmarried Relative') && stats.joy >= 65 && stats.wealth >= 60) {
    return getLifeEndingById('cool-chacha');
  }
  if (stats.wealth >= 80 && stats.family >= 80) {
    return getLifeEndingById('sharmaji-adopted');
  }
  if (stats.wealth >= 80) {
    return getLifeEndingById('moksha-dynasty');
  }
  if (stats.health >= 80) {
    return getLifeEndingById('moksha-chai-immortal');
  }
  if (traits.length >= 5 && stats.joy >= 65) {
    return getLifeEndingById('moksha-bollywood-biopic');
  }
  if (traits.includes('Corporate Boss') || traits.includes('EMI Warrior')) {
    return getLifeEndingById('eternal-manager');
  }
  return getLifeEndingById('moksha-peaceful');
}
