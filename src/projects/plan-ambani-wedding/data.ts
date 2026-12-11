import { WeddingCategory, WeddingItem } from './types';

/** Total budget: ₹5,000 Crore = 500,000 Lakhs */
export const TOTAL_BUDGET_LAKHS = 500_000;

export function formatLakhs(lakhs: number): string {
  if (lakhs === 0) return '₹0';
  if (lakhs < 100) {
    return `₹${lakhs.toLocaleString('en-IN')} Lakh`;
  }
  const crores = lakhs / 100;
  const formatted = Number.isInteger(crores)
    ? crores.toLocaleString('en-IN')
    : crores.toLocaleString('en-IN', { maximumFractionDigits: 2 });
  return `₹${formatted} Cr`;
}

export function formatFullRupees(lakhs: number): string {
  const rupees = lakhs * 100_000;
  return `₹${rupees.toLocaleString('en-IN')}`;
}

export const CATEGORIES: { id: WeddingCategory; label: string }[] = [
  { id: 'all', label: '✨ All (22)' },
  { id: 'food', label: '🥟 Food & Chai' },
  { id: 'entertainment', label: '🎤 Entertainment' },
  { id: 'flex', label: '💎 Guests & Flex' },
  { id: 'mega', label: '🛰️ Mega Ridiculous' },
];

export const WEDDING_ITEMS: WeddingItem[] = [
  {
    id: 'golgappe-gold',
    name: '24K Gold-Leaf Pani Puri Stall',
    emoji: '🥟',
    priceLakhs: 50,
    category: 'food',
    tagline: 'Mineral water sourced from Swiss glaciers. Bhaiya wears Armani.',
    reaction: 'Guests asked for "thoda teekha" and ate ₹50 Lakh of gold!',
    bg: '#FEF3C7',
  },
  {
    id: 'dolly-chai',
    name: 'Dolly Chaiwala VIP Counter',
    emoji: '🫖',
    priceLakhs: 200,
    category: 'food',
    tagline: 'Bill Gates approved cutting chai served with dramatic sunglasses.',
    reaction: 'Bill Gates just joined the queue for a second cup!',
    bg: '#FFEDD5',
  },
  {
    id: 'dhol-naagin',
    name: '100-Piece Dhol & Naagin Orchestra',
    emoji: '🥁',
    priceLakhs: 300,
    category: 'entertainment',
    tagline: 'Richter scale 4.2 earthquake guaranteed during Baraat.',
    reaction: 'Every uncle in a 5km radius just started doing the Naagin dance!',
    bg: '#FCE7F3',
  },
  {
    id: 'gold-soan-papdi',
    name: 'Edible Gold Soan Papdi Gift Box',
    emoji: '🎁',
    priceLakhs: 500,
    category: 'food',
    tagline: 'The only Soan Papdi in Indian history nobody will re-gift.',
    reaction: 'Sharma Uncle tried to smuggle 14 boxes into his Honda City!',
    bg: '#FEF9C3',
  },
  {
    id: 'orry-package',
    name: 'Orry Full-Time Selfie & Hand-Pose',
    emoji: '🤳',
    priceLakhs: 800,
    category: 'flex',
    tagline: 'Includes 400 signature chest-hand poses & viral Instagram reels.',
    reaction: 'Orry confirmed: "I am living, I am a liver, this wedding is lit!"',
    bg: '#F3E8FF',
  },
  {
    id: 'rolls-baraat',
    name: 'Fleet of 20 Rolls-Royce Baraat Cars',
    emoji: '🚘',
    priceLakhs: 1500,
    category: 'flex',
    tagline: 'Decorated with ₹4 Lakh worth of fresh marigold garlands each.',
    reaction: 'Horse union filed a formal complaint against Rolls-Royce!',
    bg: '#DBEAFE',
  },
  {
    id: 'bollywood-cameo',
    name: 'All 3 Khans Dancing Together On Stage',
    emoji: '🕺',
    priceLakhs: 2500,
    category: 'entertainment',
    tagline: 'Doing the towel step while uncles record vertically on iPads.',
    reaction: 'Film critics are crying — you achieved what ₹1000 Cr movies couldn’t!',
    bg: '#FFE4E6',
  },
  {
    id: 'charter-737',
    name: 'Chartered Boeing 737 For Relatives',
    emoji: '✈️',
    priceLakhs: 4000,
    category: 'flex',
    tagline: 'Includes complimentary in-flight thepla, pickle & luggage drama.',
    reaction: 'Mausa ji asked the pilot to stop for 5 mins at Surat for dhokla!',
    bg: '#E0F2FE',
  },
  {
    id: 'drone-peacock',
    name: '1,000-Drone Peacock Sky Show',
    emoji: '🦚',
    priceLakhs: 4500,
    category: 'entertainment',
    tagline: 'Visible from neighbouring states & confused air traffic control.',
    reaction: 'Neighbours thought aliens landed in Jamnagar!',
    bg: '#D1FAE5',
  },
  {
    id: 'diljit-sangeet',
    name: 'Diljit Dosanjh Private Sangeet',
    emoji: '🎤',
    priceLakhs: 6000,
    category: 'entertainment',
    tagline: '"Punjabi aa gaye oye!" echoing across 3,000 acres.',
    reaction: 'Even the sternest bua ji just threw her dupatta in the air!',
    bg: '#FEF3C7',
  },
  {
    id: 'rihanna-show',
    name: 'Rihanna Barefoot Sangeet Show',
    emoji: '💃',
    priceLakhs: 7500,
    category: 'entertainment',
    tagline: 'Flew in with 14 cargo trucks of stage gear for 45 minutes.',
    reaction: 'Rihanna just asked paparazzi where the chaat counter is!',
    bg: '#FCE7F3',
  },
  {
    id: 'bieber-afterparty',
    name: 'Justin Bieber Private Haldi Afterparty',
    emoji: '🎧',
    priceLakhs: 8500,
    category: 'entertainment',
    tagline: 'Singing "Baby" while guests throw organic haldi.',
    reaction: 'Justin Bieber left with a steel tiffin full of Dal Makhani!',
    bg: '#EDE9FE',
  },
  {
    id: 'zuck-mark',
    name: 'Invite Tech Billionaires In Sherwanis',
    emoji: '🤖',
    priceLakhs: 10000,
    category: 'flex',
    tagline: 'Watch Silicon Valley CEOs admire your ₹20 Cr watch in awe.',
    reaction: 'Mark Zuckerberg just googled "how to dance on Kala Chashma"!',
    bg: '#DBEAFE',
  },
  {
    id: 'coldplay-beyonce',
    name: 'Beyoncé + Coldplay Mehendi Mashup',
    emoji: '🎸',
    priceLakhs: 12000,
    category: 'entertainment',
    tagline: 'Chris Martin learns "London Thumakda" on acoustic piano.',
    reaction: 'Spotify crashed trying to livestream your Mehendi!',
    bg: '#E0E7FF',
  },
  {
    id: 'emerald-brick',
    name: 'Emerald Necklace Size of a Brick',
    emoji: '💎',
    priceLakhs: 18000,
    category: 'flex',
    tagline: 'Requires 2 personal physiotherapists for neck support.',
    reaction: 'Jewellery shop owner retired permanently after this single invoice!',
    bg: '#D1FAE5',
  },
  {
    id: 'med-cruise',
    name: '4-Day Mediterranean Pre-Wedding Cruise',
    emoji: '🛳️',
    priceLakhs: 25000,
    category: 'mega',
    tagline: 'Italy to France with live Pav Bhaji & Backstreet Boys on deck.',
    reaction: 'Italian coast guard baffled by loud Dhol beats at 2 AM!',
    bg: '#CFFAFE',
  },
  {
    id: 'glass-palace',
    name: 'Build Temporary Glass Palace Overnight',
    emoji: '🏛️',
    priceLakhs: 35000,
    category: 'mega',
    tagline: 'Air-conditioned to 18°C even in 46°C peak Indian summer.',
    reaction: 'Papa still walked around switching off unused chandelier lights!',
    bg: '#F3E8FF',
  },
  {
    id: 'repave-city',
    name: 'Re-Pave Entire City’s Roads In 48 Hours',
    emoji: '🛣️',
    priceLakhs: 42000,
    category: 'mega',
    tagline: 'Zero potholes! Citizens begging you to host a wedding every year.',
    reaction: 'Local residents voted you Honorary Mayor for life!',
    bg: '#FEF3C7',
  },
  {
    id: 'airport-intl',
    name: 'Upgrade Local Airport To International',
    emoji: '🛫',
    priceLakhs: 65000,
    category: 'mega',
    tagline: 'Temporary customs desk for 150 private jets for 10 days.',
    reaction: 'ATC tower officially ran out of parking spots for Gulfstreams!',
    bg: '#DBEAFE',
  },
  {
    id: 'ap-watches',
    name: 'Gift ₹2 Cr Luxury Watches To All Groomsmen',
    emoji: '⌚',
    priceLakhs: 75000,
    category: 'flex',
    tagline: 'Just a humble "thank you for carrying my joota" return gift.',
    reaction: 'Sisters-in-law demanded ₹200 Cr for Joota Chupai after seeing this!',
    bg: '#FFEDD5',
  },
  {
    id: 'wedding-satellite',
    name: 'Launch Private 8K Wedding Satellite',
    emoji: '🛰️',
    priceLakhs: 90000,
    category: 'mega',
    tagline: 'So Aunties in Canada can zoom in on everyone’s lehenga in 8K.',
    reaction: 'ISRO engineers applauded the orbit trajectory of your Baraat cam!',
    bg: '#E0E7FF',
  },
  {
    id: 'eiffel-toran',
    name: 'Rent Eiffel Tower & Hang Genda Phool',
    emoji: '🗼',
    priceLakhs: 150000,
    category: 'mega',
    tagline: 'Light up Paris with "SHUBH VIVAH" LED board & live Jalebi counter.',
    reaction: 'France officially declared a national holiday for your Reception!',
    bg: '#FCE7F3',
  },
];

export interface WeddingTier {
  minPct: number;
  title: string;
  emoji: string;
  color: string;
}

export const WEDDING_TIERS: WeddingTier[] = [
  { minPct: 0, title: 'Humble Court Marriage', emoji: '📝', color: '#71717A' },
  { minPct: 1, title: 'South Delhi Farmhouse Flex', emoji: '🪩', color: '#3B82F6' },
  { minPct: 12, title: 'Udaipur Palace Viral Shaadi', emoji: '🏰', color: '#8B5CF6' },
  { minPct: 35, title: 'Jamnagar Breaking News', emoji: '📺', color: '#EC4899' },
  { minPct: 70, title: 'Global Economic Stimulus', emoji: '🌍', color: '#F59E0B' },
  { minPct: 95, title: 'IMF Just Asked You For A Loan', emoji: '👑', color: '#10B981' },
];

export function getWeddingTier(spentPct: number): WeddingTier {
  let matched = WEDDING_TIERS[0];
  for (const t of WEDDING_TIERS) {
    if (spentPct >= t.minPct) matched = t;
  }
  return matched;
}
