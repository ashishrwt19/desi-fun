import { DilemmaCard, EndingInfo, MeterKey, Meters } from './types';

export const METER_META: Record<
  MeterKey,
  { label: string; shortLabel: string; emoji: string; color: string }
> = {
  sanskaar: {
    label: 'Sanskaar',
    shortLabel: 'Sanskaar',
    emoji: '🙏',
    color: '#F59E0B',
  },
  mummy: {
    label: 'Mummy’s Mood',
    shortLabel: 'Mummy',
    emoji: '👩🏽',
    color: '#EC4899',
  },
  society: {
    label: 'Society Image',
    shortLabel: 'Log Kya?',
    emoji: '👀',
    color: '#3B82F6',
  },
  peace: {
    label: 'Mental Peace',
    shortLabel: 'Peace',
    emoji: '🧘',
    color: '#10B981',
  },
};

export const ENDINGS: EndingInfo[] = [
  // --- 8 CORE METER ENDINGS ---
  {
    id: 'sanskaar-low',
    category: 'meter',
    meter: 'sanskaar',
    type: 'low',
    hint: '🙏 Sanskaar → 0%',
    emoji: '🚫',
    title: 'Declared Anti-Sanskaari',
    description:
      'Colony WhatsApp Group unanimously passed a resolution blaming "aaj kal ke mobile phones" for your downfall.',
    color: '#EF4444',
  },
  {
    id: 'sanskaar-high',
    category: 'meter',
    meter: 'sanskaar',
    type: 'high',
    hint: '🙏 Sanskaar → 100%',
    emoji: '🏔️',
    title: 'Accidental Himalayan Sanyas',
    description:
      'You became so outrageously sanskaari that you touched the Swiggy boy’s feet and ascended to Rishikesh.',
    color: '#F59E0B',
  },
  {
    id: 'mummy-low',
    category: 'meter',
    meter: 'mummy',
    type: 'low',
    hint: '👩🏽 Mummy → 0%',
    emoji: '🩴',
    title: 'Mummy’s Silent Treatment',
    description:
      'Mummy stopped yelling and just sighed: "Koi baat nahi, main mar jaungi tab samajh aayega." Instant knockout.',
    color: '#EC4899',
  },
  {
    id: 'mummy-high',
    category: 'meter',
    meter: 'mummy',
    type: 'high',
    hint: '👩🏽 Mummy → 100%',
    emoji: '💍',
    title: 'Surprise Arranged Marriage',
    description:
      'Mummy got SO happy with you that she booked a banquet hall & fixed your wedding for next Thursday.',
    color: '#DB2777',
  },
  {
    id: 'society-low',
    category: 'meter',
    meter: 'society',
    type: 'low',
    hint: '👀 Log Kya? → 0%',
    emoji: '🗣️',
    title: 'Exiled From Colony Kitty Party',
    description:
      'Aunties now lower their voices whenever you walk past the park. Sharma Uncle refuses to make eye contact.',
    color: '#2563EB',
  },
  {
    id: 'society-high',
    category: 'meter',
    meter: 'society',
    type: 'high',
    hint: '👀 Log Kya? → 100%',
    emoji: '💸',
    title: '14 Uncles Asked For A Loan',
    description:
      'Society thinks you’re a secret Ambani. Every relative now wants ₹5 Lakh for their son’s "import-export business."',
    color: '#1D4ED8',
  },
  {
    id: 'peace-low',
    category: 'meter',
    meter: 'peace',
    type: 'low',
    hint: '🧘 Peace → 0%',
    emoji: '🎸',
    title: 'Rage-Quit To Kasol',
    description:
      'You exited 9 family WhatsApp groups at once, bought a ukulele, and now sell momos in Himachal Pradesh.',
    color: '#059669',
  },
  {
    id: 'peace-high',
    category: 'meter',
    meter: 'peace',
    type: 'high',
    hint: '🧘 Peace → 100%',
    emoji: '🛸',
    title: 'Nirvana & Income Tax Notice',
    description:
      'You reached 100% zen detachment, ignored every relative AND forgot to file your ITR. Your CA is crying.',
    color: '#8B5CF6',
  },

  // --- 4 SECRET COMBO ENDINGS ---
  {
    id: 'combo-sharmaji-heir',
    category: 'combo',
    hint: 'Hit 100% 🙏 or 👀 while both ≥ 75%',
    emoji: '👑',
    title: 'Adopted By Sharma Uncle',
    description:
      'Sharma Uncle disowned his own son and officially crowned YOU as the new Colony Gold Standard!',
    color: '#D97706',
  },
  {
    id: 'combo-nri-cousin',
    category: 'combo',
    hint: 'Hit extreme with 🧘 ≥ 75% & 👀 ≤ 25%',
    emoji: '✈️',
    title: 'Became The Toxic NRI Cousin',
    description:
      'You moved to Canada, developed a fake accent in 11 days, and now ask "Oh my god, how do you breathe this air?"',
    color: '#0284C7',
  },
  {
    id: 'combo-shark-tank',
    category: 'combo',
    hint: 'Hit extreme with 👩🏽 ≤ 25% & 🧘 ≥ 70%',
    emoji: '🫖',
    title: 'Shark Tank Chai Billionaire',
    description:
      'Everyone stopped judging you the second Aman Gupta offered ₹5 Crore for your AI Kulhad Chai startup!',
    color: '#059669',
  },
  {
    id: 'combo-black-sheep',
    category: 'combo',
    hint: 'Hit 0% with 👩🏽 ≤ 25% & 🙏 ≤ 25%',
    emoji: '😈',
    title: 'Legendary Family Black Sheep',
    description:
      'Relatives now use YOUR name to scare kids into finishing homework. Zero expectations = absolute freedom!',
    color: '#DC2626',
  },

  // --- 7 WILD CARD SECRET ENDINGS ---
  {
    id: 'wild-whatsapp-purge',
    category: 'wildcard',
    hint: '⚡ Wild Card: Family WhatsApp Admin',
    emoji: '💥',
    title: 'The Great Family Group Purge',
    description:
      'You kicked all 83 relatives from the Family WhatsApp Group and changed the icon to a frog. Historic peace.',
    color: '#EF4444',
  },
  {
    id: 'wild-goa-activa',
    category: 'wildcard',
    hint: '⚡ Wild Card: Roka Escape Plan',
    emoji: '🛵',
    title: 'Eloped On A Rented Activa',
    description:
      'You sneaked out of your own Roka ceremony mid-sangeet and rode a ₹400/day Activa straight to Baga Beach!',
    color: '#F97316',
  },
  {
    id: 'wild-cricket-deed',
    category: 'wildcard',
    hint: '⚡ Wild Card: Sharma Uncle’s Challenge',
    emoji: '🏏',
    title: 'Won Uncle’s Plot In Gully Cricket',
    description:
      'You hit Sharmaji’s son for 6 sixes in a row in front of the entire colony. Uncle handed over his Maruti keys.',
    color: '#10B981',
  },
  {
    id: 'wild-dj-sanskaar',
    category: 'wildcard',
    hint: '⚡ Wild Card: Career Plot Twist',
    emoji: '🎧',
    title: 'Viral “DJ Sanskaar” Boiler Room',
    description:
      'Your remix of Morning Aarti + Yo Yo Honey Singh got 40M Reels views! Papa now manages your bookings.',
    color: '#8B5CF6',
  },
  {
    id: 'wild-rwa-president',
    category: 'wildcard',
    hint: '⚡ Wild Card: RWA Showdown',
    emoji: '🏛️',
    title: 'Accidentally Elected RWA President',
    description:
      'You out-argued the Society Secretary so hard that 40 uncles applauded and forced you to manage parking disputes forever.',
    color: '#2563EB',
  },
  {
    id: 'wild-tv-debate',
    category: 'wildcard',
    hint: '⚡ Wild Card: Dinner Table Politics',
    emoji: '📺',
    title: 'Accidental Primetime Debate Panelist',
    description:
      'Your Sunday dinner argument was so loud a TV channel put you in a 12-box screaming panel at 9 PM!',
    color: '#DC2626',
  },
  {
    id: 'wild-ladakh-ghost',
    category: 'wildcard',
    hint: '⚡ Wild Card: Diwali Safai Meltdown',
    emoji: '🏍️',
    title: 'Ghosted Bloodline For Ladakh',
    description:
      'Midway through cleaning ceiling fans for Diwali, you dropped the jhaadu, rented a Bullet, and vanished to Leh.',
    color: '#0D9488',
  },

  // --- 1 SURVIVAL MILESTONE TROPHY ENDING ---
  {
    id: 'milestone-legend',
    category: 'milestone',
    hint: '🏆 Survive 25+ dilemmas in one run!',
    emoji: '🕉️',
    title: 'Immortal Indian Adult',
    description:
      'You survived 25+ Indian society dilemmas without cracking! Log kuch nahi keh paaye — you won Indian adulthood.',
    color: '#CA8A04',
  },
];

export function getEndingById(id: string): EndingInfo {
  return ENDINGS.find((e) => e.id === id) || ENDINGS[0];
}

export function resolveMeterEnding(meters: Meters): EndingInfo | null {
  const keys: MeterKey[] = ['sanskaar', 'mummy', 'society', 'peace'];
  let hitKey: MeterKey | null = null;
  let hitType: 'low' | 'high' | null = null;

  for (const k of keys) {
    if (meters[k] <= 0) {
      hitKey = k;
      hitType = 'low';
      break;
    }
    if (meters[k] >= 100) {
      hitKey = k;
      hitType = 'high';
      break;
    }
  }

  if (!hitKey || !hitType) return null;

  // Check 4 Secret Combo Endings first!
  if (
    (hitKey === 'sanskaar' || hitKey === 'society') &&
    hitType === 'high' &&
    meters.sanskaar >= 75 &&
    meters.society >= 75
  ) {
    return getEndingById('combo-sharmaji-heir');
  }
  if (meters.peace >= 75 && meters.society <= 25) {
    return getEndingById('combo-nri-cousin');
  }
  if (meters.mummy <= 25 && meters.peace >= 70) {
    return getEndingById('combo-shark-tank');
  }
  if (hitType === 'low' && meters.mummy <= 25 && meters.sanskaar <= 25) {
    return getEndingById('combo-black-sheep');
  }

  return getEndingById(`${hitKey}-${hitType}`);
}

export const DILEMMA_CARDS: DilemmaCard[] = [
  // === CLASSIC RELATIVES & SOCIETY (18) ===
  {
    id: 'sharma-package',
    character: 'Sharma Uncle',
    role: 'Nosy Colony Legend',
    avatar: '👴🏽',
    bgTint: '#DBEAFE',
    prompt: '“Beta, package kitna hai? Aur CTC mat batana, in-hand batao!”',
    left: {
      label: '“Enough to buy peace”',
      reaction: 'Uncle whispered "berozgaar hai" to 3 aunties.',
      delta: { society: -16, peace: 14, sanskaar: -8 },
    },
    right: {
      label: 'Exaggerate by 40%',
      reaction: 'Uncle’s jaw dropped. Mummy beamed with pride!',
      delta: { society: 16, mummy: 12, peace: -10, sanskaar: -6 },
    },
  },
  {
    id: 'bua-paneer',
    character: 'Bua Ji',
    role: 'Wedding VIP Threat',
    avatar: '👵🏽',
    bgTint: '#FCE7F3',
    prompt: '“Nobody served me Paneer Tikka first! I am leaving this wedding right now!”',
    left: {
      label: 'Touch feet + bring tray',
      reaction: 'Crisis averted, but your self-respect took a hit.',
      delta: { sanskaar: 14, mummy: 14, society: 10, peace: -14 },
    },
    right: {
      label: '“Book Uber Premier?”',
      reaction: 'Bua Ji cried for 40 minutes. Legendary chaos.',
      delta: { sanskaar: -18, mummy: -16, peace: 16 },
    },
  },
  {
    id: 'whatsapp-nasa',
    character: 'Chacha Ji',
    role: 'Family WhatsApp Admin',
    avatar: '👨🏽‍🦳',
    bgTint: '#FEF3C7',
    prompt: 'Forwarded: “NASA confirmed Diwali lights visible from Mars! Forward to 11 people!”',
    left: {
      label: 'Send fact-check link',
      reaction: 'Chacha muted you for 6 months. Sweet silence!',
      delta: { sanskaar: -14, society: -12, peace: 18 },
    },
    right: {
      label: 'Reply 🙏 Good Morning 🙏',
      reaction: 'Chacha sent 14 glittery rose GIFs in approval.',
      delta: { sanskaar: 14, society: 10, peace: -12 },
    },
  },
  {
    id: 'goa-permission',
    character: 'Mummy',
    role: 'Home Minister',
    avatar: '👩🏽',
    bgTint: '#FFE4E6',
    prompt: 'Friends planned a Goa trip. You need Mummy’s signature to survive.',
    left: {
      label: 'Call it “Office Offsite”',
      reaction: 'Approved! Just pray nobody tags you in beach reels.',
      delta: { peace: 16, sanskaar: -12, mummy: 8 },
    },
    right: {
      label: 'Confess it’s Goa',
      reaction: 'Mummy: “Goa? Shaadi ke baad jaana!” Trip cancelled.',
      delta: { sanskaar: 14, mummy: 12, peace: -16 },
    },
  },
  {
    id: 'soan-papdi',
    character: 'Diwali Season',
    role: 'Annual Box Economy',
    avatar: '🎁',
    bgTint: '#FFEDD5',
    prompt: 'You just received your 7th box of Haldiram Soan Papdi this Diwali.',
    left: {
      label: 'Re-gift to Sharma Uncle',
      reaction: 'Plot twist: it was originally HIS box from 2023!',
      delta: { society: -14, peace: 10, mummy: 10 },
    },
    right: {
      label: 'Buy Kaju Katli instead',
      reaction: 'Wallet cried, but colony hailed you as royalty.',
      delta: { society: 16, mummy: 14, peace: -10 },
    },
  },
  {
    id: 'car-plastic',
    character: 'Papa',
    role: 'Chief Financial Officer',
    avatar: '👨🏽‍🦱',
    bgTint: '#E0E7FF',
    prompt: 'Papa bought a new Swift 14 months ago. The plastic seat covers are STILL on.',
    left: {
      label: 'Secretly peel them off',
      reaction: 'Papa mourned the seats like a lost relative.',
      delta: { peace: 16, mummy: -12, sanskaar: -12 },
    },
    right: {
      label: 'Praise the crinkly sound',
      reaction: 'Papa smiled & handed you ₹500 for petrol!',
      delta: { sanskaar: 14, mummy: 10, peace: -12 },
    },
  },
  {
    id: 'mausi-rotis',
    character: 'Mausi Ji',
    role: 'Calorie Enforcer',
    avatar: '👩🏽‍🦱',
    bgTint: '#ECFDF5',
    prompt: '“Beta you look so thin! Eat 4 more ghee-soaked rotis right now!”',
    left: {
      label: '“I’m on a keto diet”',
      reaction: 'Mausi: “Yeh angrezi bimaari band karo!”',
      delta: { sanskaar: -12, mummy: -12, peace: 12 },
    },
    right: {
      label: 'Eat till food coma',
      reaction: 'You cannot stand up, but Mausi blessed your entire lineage.',
      delta: { sanskaar: 14, mummy: 14, peace: -14 },
    },
  },
  {
    id: 'steel-dabba',
    character: 'Mummy',
    role: 'Tupperware Detective',
    avatar: '🍱',
    bgTint: '#FEF9C3',
    prompt: 'You accidentally left Mummy’s favorite ₹90 steel dabba at the office.',
    left: {
      label: 'Buy identical dabba',
      reaction: 'Mummy spotted the wrong shine in 0.3 seconds!',
      delta: { mummy: -14, peace: -8, society: 6 },
    },
    right: {
      label: 'Confess immediately',
      reaction: '15-minute lecture, but your soul stayed intact.',
      delta: { sanskaar: 14, mummy: -10, peace: 10 },
    },
  },
  {
    id: 'chai-politeness',
    character: 'Guest Uncle',
    role: 'Master Of Reverse Psychology',
    avatar: '☕',
    bgTint: '#F3E8FF',
    prompt: 'Guest says: “Nahi nahi beta, don’t trouble yourself with chai, I just had it.”',
    left: {
      label: 'Say “Okay cool!”',
      reaction: 'Rookie mistake! He told the whole colony you’re stingy.',
      delta: { society: -18, sanskaar: -14, peace: 12 },
    },
    right: {
      label: 'Make adrak chai anyway',
      reaction: 'He drank 2 cups + half a packet of Marie Gold!',
      delta: { sanskaar: 14, society: 14, peace: -10 },
    },
  },
  {
    id: 'us-cousin',
    character: 'Cousin From Bay Area',
    role: 'NRI Accent Unlocked',
    avatar: '🇺🇸',
    bgTint: '#DBEAFE',
    prompt: '“Oh my gawd, Indian traffic is SO crazy, back in San Jose we never honk...”',
    left: {
      label: 'Take him for spicy chaat',
      reaction: 'His stomach surrendered, your ego soared!',
      delta: { peace: 16, society: -10, sanskaar: -10 },
    },
    right: {
      label: 'Nod & ask for iPhone',
      reaction: 'He promised a "refurbished charger" next trip.',
      delta: { society: 12, mummy: 10, peace: -12 },
    },
  },
  {
    id: 'shagun-revenge',
    character: 'Wedding Envelope',
    role: 'Shagun Ledger 1998–2026',
    avatar: '💌',
    bgTint: '#FCE7F3',
    prompt: 'Chacha gave ₹101 at your sister’s wedding. Now it’s his son’s wedding.',
    left: {
      label: 'Petty ₹101 revenge',
      reaction: 'Mummy checked the diary and nodded coldly. Justice served.',
      delta: { peace: 14, mummy: 12, society: -14 },
    },
    right: {
      label: 'Flex ₹2,100 + ₹1 coin',
      reaction: 'Power move! Chacha couldn’t sleep for 3 nights.',
      delta: { society: 18, sanskaar: 12, peace: -14 },
    },
  },
  {
    id: 'startup-pitch',
    character: 'Career Crossroads',
    role: 'Peak Bangalore Energy',
    avatar: '🚀',
    bgTint: '#DCFCE7',
    prompt: 'You want to quit your IT job to build an AI-powered Chai app.',
    left: {
      label: 'Tell Papa the truth',
      reaction: 'Papa immediately emailed you 4 SBI PO exam forms.',
      delta: { mummy: -14, society: -14, peace: 14 },
    },
    right: {
      label: 'Say “It’s a Govt Tender”',
      reaction: 'Papa bragged about you at the morning walk club!',
      delta: { society: 16, mummy: 14, sanskaar: -12, peace: -6 },
    },
  },
  {
    id: 'secretary-uncle',
    character: 'Society Secretary',
    role: 'Human CCTV Camera',
    avatar: '🔭',
    bgTint: '#FEF3C7',
    prompt: '“Beta, why did a friend visit your bachelor flat at 8:07 PM?!”',
    left: {
      label: '“She’s my cousin Uncle”',
      reaction: 'Classic shield! Uncle muttered and walked away.',
      delta: { society: 12, sanskaar: -10, peace: 10 },
    },
    right: {
      label: 'Cite tenant rights',
      reaction: 'Heroic stand, but your landlord just texted “Call me.”',
      delta: { peace: 14, society: -16, mummy: -10 },
    },
  },
  {
    id: 'board-marks',
    character: 'Result Day',
    role: 'Relatives Dialing Nonstop',
    avatar: '📝',
    bgTint: '#E0F2FE',
    prompt: 'You got 94.8% in boards. Relatives ask: “Where did the other 5.2% go?”',
    left: {
      label: '“Ask your son’s 72%”',
      reaction: 'Nuclear roast! Phone stopped ringing forever.',
      delta: { peace: 18, sanskaar: -16, society: -14 },
    },
    right: {
      label: 'Blame strict checking',
      reaction: 'Safe diplomatic answer. Mummy served laddoos.',
      delta: { sanskaar: 12, mummy: 14, society: 10, peace: -10 },
    },
  },
  {
    id: 'cough-phone',
    character: 'Mummy MD',
    role: 'Chief Home Diagnostician',
    avatar: '🩺',
    bgTint: '#FEE2E2',
    prompt: 'You coughed once. Mummy diagnosed: “Aur chalao phone! Subah jaldi nahi uthte!”',
    left: {
      label: 'Drink Haldi Doodh silently',
      reaction: 'Tasted like yellow lava, but Mummy kissed your forehead.',
      delta: { sanskaar: 14, mummy: 14, peace: -12 },
    },
    right: {
      label: 'Explain viral biology',
      reaction: 'Mummy: “Zyada doctor mat bano!” Instant debuff.',
      delta: { mummy: -14, sanskaar: -10, peace: 12 },
    },
  },
  {
    id: 'unannounced-guests',
    character: 'Mausa Ji + 5 Kids',
    role: 'Sunday 11 AM Surprise',
    avatar: '🚪',
    bgTint: '#FFEDD5',
    prompt: 'Surprise! Mausa Ji & 5 hyperactive cousins arrived unannounced. Your PS5 is visible.',
    left: {
      label: 'Hide PS5 + Good Day pack',
      reaction: 'Saved your controller, served Parle-G like a pro.',
      delta: { peace: 14, society: -12, sanskaar: -10 },
    },
    right: {
      label: 'Order 2kg Samosa & smile',
      reaction: 'Cousin deleted your FIFA save, but you’re the GOAT host.',
      delta: { society: 16, mummy: 14, peace: -16 },
    },
  },
  {
    id: 'shaadi-biodata',
    character: 'Matchmaker Auntie',
    role: 'Human Tinder 1995',
    avatar: '📜',
    bgTint: '#FCE7F3',
    prompt: '“Send 3 smiling photos! We found a tall, fair, veg, non-drinking IIT-IIM match!”',
    left: {
      label: 'Say “I’m prepping UPSC”',
      reaction: 'The ultimate Indian cheat code! Bought yourself 4 years.',
      delta: { society: 14, peace: 14, sanskaar: 8, mummy: -8 },
    },
    right: {
      label: 'Send LinkedIn headshot',
      reaction: 'Auntie asked if you have a "more traditional kurta pic."',
      delta: { mummy: 14, society: 12, peace: -14 },
    },
  },
  {
    id: 'baraat-dj',
    character: 'Baraat DJ',
    role: 'Max Bass 200dB',
    avatar: '🎺',
    bgTint: '#EDE9FE',
    prompt: 'DJ drops the legendary Naagin tune right in front of your crush’s family!',
    left: {
      label: 'Full floor Naagin dance',
      reaction: 'Uncles showered ₹10 notes! Zero dignity, max legend.',
      delta: { peace: 14, mummy: 10, society: -14, sanskaar: -8 },
    },
    right: {
      label: 'Stand stiff with Pepsi',
      reaction: 'Looked mature and dignified, died slightly inside.',
      delta: { society: 14, sanskaar: 12, peace: -12 },
    },
  },

  // === 20 BRAND NEW HILARIOUS INDIAN DILEMMAS ===
  {
    id: 'wfh-dhaniya',
    character: 'Mummy (WFH Edition)',
    role: 'Thinks Laptop = Free Time',
    avatar: '💻',
    bgTint: '#ECFDF5',
    prompt: 'You’re presenting to the US client on Zoom. Mummy yells: “Beta, jaake 1kg pyaaz le aa!”',
    left: {
      label: 'Mute mic & run for pyaaz',
      reaction: 'Missed 2 questions, but avoided a flying belan.',
      delta: { mummy: 16, sanskaar: 12, peace: -14 },
    },
    right: {
      label: 'Lock bedroom door',
      reaction: 'Mummy knocked with a steel spoon until the call ended.',
      delta: { mummy: -14, peace: 12, society: -6 },
    },
  },
  {
    id: 'swiggy-lauki',
    character: 'Dinner Table',
    role: 'Lauki Ki Sabzi Alert',
    avatar: '🍲',
    bgTint: '#FEF3C7',
    prompt: 'Mummy made boiled Lauki. You secretly ordered Chicken Biryani on Swiggy.',
    left: {
      label: 'Collect at gate in stealth',
      reaction: 'Success! Until the watchman shouted "BIRYANI AAYA!"',
      delta: { peace: 14, mummy: -14, sanskaar: -8 },
    },
    right: {
      label: 'Cancel & eat Lauki',
      reaction: 'Lost ₹320 cancellation fee, gained Mummy’s tearful blessing.',
      delta: { mummy: 16, sanskaar: 14, peace: -16 },
    },
  },
  {
    id: 'sarojini-shoes',
    character: 'Papa (Shopping Audit)',
    role: 'Price Tag Forensic Expert',
    avatar: '👟',
    bgTint: '#E0F2FE',
    prompt: 'You bought ₹7,500 Nike sneakers with your own salary. Papa asks: “Kitne ke liye?”',
    left: {
      label: 'Lie: “₹1,200 sale mein”',
      reaction: 'Papa: “Still expensive! ₹400 mein local market mein milta!”',
      delta: { peace: 12, mummy: 10, sanskaar: -8 },
    },
    right: {
      label: 'Tell real price ₹7,500',
      reaction: 'Papa calculated how much FD interest ₹7,500 earns in 30 years.',
      delta: { sanskaar: 10, mummy: -14, peace: -12, society: 10 },
    },
  },
  {
    id: 'sunday-champi',
    character: 'Mummy With Parachute Oil',
    role: 'Sunday 9 AM Ambush',
    avatar: '🥥',
    bgTint: '#FFFBEB',
    prompt: '“Sit down! Let me do coconut oil champi before your brunch date!”',
    left: {
      label: 'Submit to shiny hair',
      reaction: 'Your scalp reflects sunlight like a mirror, but Mummy is beaming.',
      delta: { mummy: 16, sanskaar: 12, society: -8, peace: -8 },
    },
    right: {
      label: 'Escape out the door',
      reaction: 'Mummy: “Takla ho jayega toh mat rona!”',
      delta: { peace: 14, mummy: -14, sanskaar: -8 },
    },
  },
  {
    id: 'pocha-tshirt',
    character: 'Favorite College T-Shirt',
    role: 'Circle Of Middle-Class Life',
    avatar: '👕',
    bgTint: '#DBEAFE',
    prompt: 'You caught Mummy turning your favorite concert T-shirt into a floor pocha.',
    left: {
      label: 'Rescue it dramatically',
      reaction: 'Saved the tee, got a 10-min lecture on "respecting cleanliness."',
      delta: { peace: 14, mummy: -12, sanskaar: -6 },
    },
    right: {
      label: 'Accept its destiny',
      reaction: 'Living room floor has never been shinier. True middle-class maturity.',
      delta: { sanskaar: 12, mummy: 14, peace: -12 },
    },
  },
  {
    id: 'engineer-tech-support',
    character: 'Fufa Ji',
    role: 'Free IT Department',
    avatar: '🖨️',
    bgTint: '#EDE9FE',
    prompt: '“You’re a software engineer, right? Fix my 2009 printer and hack my Wi-Fi password!”',
    left: {
      label: 'Restart router & leave',
      reaction: 'It worked! Now 6 more uncles are bringing broken toasters.',
      delta: { society: 16, sanskaar: 12, peace: -14 },
    },
    right: {
      label: '“I only code in Python”',
      reaction: 'Fufa Ji: “Itna bada degree kis kaam ka jab printer nahi banta?”',
      delta: { society: -16, peace: 14, sanskaar: -8 },
    },
  },
  {
    id: 'wet-towel',
    character: 'Bed Security Breach',
    role: 'Defcon 1 At Home',
    avatar: '🛏️',
    bgTint: '#FFE4E6',
    prompt: 'You left a damp towel on the bed for 14 seconds. Mummy’s footsteps echo down the hall.',
    left: {
      label: 'Dive & fling to balcony',
      reaction: 'Pulled a hamstring, avoided World War III!',
      delta: { mummy: 12, peace: 10, sanskaar: 8 },
    },
    right: {
      label: 'Blame younger sibling',
      reaction: 'Sibling got grounded. Cold-blooded survival tactic.',
      delta: { mummy: 8, sanskaar: -16, peace: 12 },
    },
  },
  {
    id: 'starbucks-sabzi',
    character: 'Weekend Paradox',
    role: 'Peak Indian Economics',
    avatar: '🧋',
    bgTint: '#D1FAE5',
    prompt: 'You just paid ₹460 for iced coffee. Now the sabziwala asks ₹30 for lemons.',
    left: {
      label: 'Fight hard for ₹20',
      reaction: 'Won ₹10! Inner Indian Mummy awakened with pride.',
      delta: { mummy: 14, society: 8, peace: -6, sanskaar: -6 },
    },
    right: {
      label: 'Pay ₹30 silently',
      reaction: 'Mummy watched from balcony and shook her head in shame.',
      delta: { mummy: -12, peace: 12, sanskaar: 8 },
    },
  },
  {
    id: 'touch-27-feet',
    character: 'Family Gathering',
    role: 'Cardio Workout',
    avatar: '🙏',
    bgTint: '#FEF9C3',
    prompt: '27 elderly relatives are lined up in the hall. Time for the Paay-Laagu gauntlet.',
    left: {
      label: 'Touch all 27 feet',
      reaction: 'Lower back destroyed, pocket full of ₹1,800 cash!',
      delta: { sanskaar: 18, society: 14, peace: -14 },
    },
    right: {
      label: 'Do 1 group “Namaste all!”',
      reaction: 'Efficient! Half the room gasped at your audacity.',
      delta: { sanskaar: -16, society: -12, peace: 16 },
    },
  },
  {
    id: 'uncle-fd-advice',
    character: 'Bank Uncle',
    role: 'Anti-Crypto Crusader',
    avatar: '🏦',
    bgTint: '#DBEAFE',
    prompt: '“Beta, yeh stocks-wocks juaa hai! Put 100% of salary in LIC & Fixed Deposit!”',
    left: {
      label: 'Explain index funds',
      reaction: 'Uncle called your Papa to warn him you’re gambling.',
      delta: { society: -12, mummy: -10, peace: 14 },
    },
    right: {
      label: '“Yes Uncle, LIC is best”',
      reaction: 'Uncle sold you a 25-year endowment policy on the spot.',
      delta: { sanskaar: 14, society: 14, peace: -16 },
    },
  },
  {
    id: '2am-maggi',
    character: 'Midnight Cravings',
    role: 'Stealth Kitchen Mission',
    avatar: '🍜',
    bgTint: '#FFEDD5',
    prompt: 'It’s 2:15 AM. You’re making cheese Maggi. A steel spoon slips and hits the marble floor.',
    left: {
      label: 'Freeze like a statue',
      reaction: 'CLANG echoed across 3 floors. Papa turned on the hall light.',
      delta: { mummy: -12, peace: -10, sanskaar: -6 },
    },
    right: {
      label: 'Make extra bowl for Papa',
      reaction: 'Papa ate half your Maggi in silence. Respect earned.',
      delta: { mummy: 10, sanskaar: 14, peace: 10 },
    },
  },
  {
    id: 'zomato-dabba',
    character: 'Plastic Container Hoard',
    role: 'Indian Kitchen Museum',
    avatar: '🥡',
    bgTint: '#ECFDF5',
    prompt: 'You threw away a clean Zomato black plastic container in the dustbin.',
    left: {
      label: 'Fish it out & wash it',
      reaction: 'Crisis averted! It now joins the 64 other containers under the sink.',
      delta: { mummy: 14, sanskaar: 10, peace: -10 },
    },
    right: {
      label: 'Say “We already have 64!”',
      reaction: 'Mummy: “Kaam aata hai guests ko khana dene mein!”',
      delta: { mummy: -16, peace: 12, sanskaar: -8 },
    },
  },
  {
    id: 'humanities-choice',
    character: 'Career Counseling',
    role: 'Science vs Life',
    avatar: '🎨',
    bgTint: '#FCE7F3',
    prompt: 'Your cousin wants to take Arts/Design instead of Engineering. Relatives ask YOUR opinion.',
    left: {
      label: 'Back the cousin 100%',
      reaction: 'Cousin cried happy tears. 4 uncles glared at you.',
      delta: { peace: 16, society: -14, sanskaar: -8 },
    },
    right: {
      label: '“Do B.Tech first, then Arts”',
      reaction: 'Classic Indian diplomatic answer! Uncles nodded sagely.',
      delta: { society: 14, sanskaar: 12, peace: -12 },
    },
  },
  {
    id: 'stingy-friend',
    character: 'Dinner Bill Split',
    role: 'UPI Network Magician',
    avatar: '🧾',
    bgTint: '#F3E8FF',
    prompt: 'Friend ate 2 starters & mocks: “Bro my GPay server is down, tu de de, bhej dunga!”',
    left: {
      label: 'Hand him your hotspot',
      reaction: 'His GPay magically revived in 2 seconds! Savage.',
      delta: { peace: 16, society: -10, sanskaar: -6 },
    },
    right: {
      label: 'Pay ₹2,400 politely',
      reaction: 'You will never see that money again. Pure generosity.',
      delta: { society: 12, sanskaar: 12, peace: -14 },
    },
  },
  {
    id: 'relative-photo',
    character: 'Wedding Photographer',
    role: 'Forced Smile Police',
    avatar: '📸',
    bgTint: '#FEF3C7',
    prompt: 'You’re mid-bite on a giant Gulab Jamun when the bright video spotlight blinds your face.',
    left: {
      label: 'Chew aggressively & wave',
      reaction: 'Immortalized in 4K on the wedding DVD forever.',
      delta: { peace: 12, society: -12, mummy: -8 },
    },
    right: {
      label: 'Swallow whole & pose',
      reaction: 'Nearly choked, looked majestic in the family album.',
      delta: { society: 14, mummy: 12, peace: -12 },
    },
  },
  {
    id: 'geyser-switch',
    character: 'Winter Morning',
    role: 'Electricity Bill Surveillance',
    avatar: '🚿',
    bgTint: '#E0F2FE',
    prompt: 'You forgot to turn off the bathroom geyser for 18 minutes.',
    left: {
      label: 'Run & flip switch quietly',
      reaction: 'Too late — Papa already heard the thermostat click.',
      delta: { mummy: -10, peace: -8, sanskaar: 6 },
    },
    right: {
      label: 'Tell Papa water is warm for him',
      reaction: '400 IQ move! Papa thanked you and went for a bath!',
      delta: { sanskaar: 14, mummy: 12, peace: 10 },
    },
  },
  {
    id: 'destination-wedding',
    character: 'Rich Cousin’s Invite',
    role: 'Udaipur Theme: Pastel Linen',
    avatar: '🏰',
    bgTint: '#FCE7F3',
    prompt: 'Cousin’s Udaipur wedding has 6 outfit themes + ₹45,000 flight tickets (on your own expense).',
    left: {
      label: 'Fake viral fever',
      reaction: 'Saved ₹60,000 and watched Netflix in pajamas!',
      delta: { peace: 18, society: -16, mummy: -12 },
    },
    right: {
      label: 'Swipe credit card & go',
      reaction: 'Amazing Insta reels, eating plain Maggi till next Diwali.',
      delta: { society: 18, mummy: 14, peace: -16 },
    },
  },
  {
    id: 'papa-mileage',
    character: 'Highway Road Trip',
    role: 'Kitna Deti Hai?',
    avatar: '⛽',
    bgTint: '#DCFCE7',
    prompt: 'You’re driving at 95 km/h on an empty expressway. Papa stares at the speedometer.',
    left: {
      label: 'Drop to 62 km/h (eco mode)',
      reaction: '24 km/l achieved! Papa bragged to the toll booth guy.',
      delta: { sanskaar: 12, mummy: 12, peace: -10 },
    },
    right: {
      label: 'Say “Limit is 100 Papa”',
      reaction: 'Papa gripped the door handle like a rollercoaster.',
      delta: { peace: 12, mummy: -12, sanskaar: -10 },
    },
  },
  {
    id: 'guests-biscuits',
    character: 'Secret Biscuit Vault',
    role: 'Top Shelf Diplomacy',
    avatar: '🍪',
    bgTint: '#FFEDD5',
    prompt: 'You opened the fancy Hide & Seek pack that Mummy was saving for "VIP guests."',
    left: {
      label: 'Tape packet shut neatly',
      reaction: 'Worked until Chacha opened an empty pack on Sunday!',
      delta: { peace: 10, mummy: -16, society: -10 },
    },
    right: {
      label: 'Buy 2 replacement packs',
      reaction: 'Mummy was thrilled and gave you 1 biscuit as reward.',
      delta: { mummy: 16, sanskaar: 12, peace: -10 },
    },
  },
  {
    id: 'morning-alarm',
    character: 'Sunday 7:30 AM',
    role: 'Fan Turned Off Crime',
    avatar: '☀️',
    bgTint: '#FEF9C3',
    prompt: 'Mummy turned OFF your ceiling fan and opened all curtains while screaming “11 BAJ GAYE!” (It’s 7:30 AM).',
    left: {
      label: 'Get up & make her chai',
      reaction: 'Mummy nearly fainted from shock & joy!',
      delta: { mummy: 18, sanskaar: 16, peace: -12 },
    },
    right: {
      label: 'Pull blanket over head',
      reaction: 'Mummy started vacuuming right next to your pillow.',
      delta: { mummy: -14, peace: 10, sanskaar: -10 },
    },
  },

  // === 7 WILD CARDS (Can unlock instant Secret Endings OR play safe!) ===
  {
    id: 'wild-card-whatsapp',
    character: 'Family WhatsApp Glitch',
    role: '⚡ WILD CARD • SECRET ENDING RISK',
    avatar: '📱',
    bgTint: '#FEE2E2',
    isWildCard: true,
    prompt: 'Chacha accidentally made YOU the sole Admin of the 84-member Family WhatsApp Group!',
    left: {
      label: '🔥 Kick EVERYONE & delete',
      reaction: 'ABSOLUTE MADLAD!',
      delta: {},
      secretEndingId: 'wild-whatsapp-purge',
    },
    right: {
      label: 'Quietly pass admin back',
      reaction: 'Smart move. Lived to fight another Good Morning forward.',
      delta: { sanskaar: 10, society: 8, peace: -6 },
    },
  },
  {
    id: 'wild-card-roka',
    character: 'Emergency Roka Setup',
    role: '⚡ WILD CARD • SECRET ENDING RISK',
    avatar: '🛵',
    bgTint: '#FFEDD5',
    isWildCard: true,
    prompt: 'Relatives surprise-booked a Roka ceremony for you tonight. A friend’s Activa is idling outside.',
    left: {
      label: '🔥 Jump on Activa → Goa!',
      reaction: 'VROOOOM!',
      delta: {},
      secretEndingId: 'wild-goa-activa',
    },
    right: {
      label: 'Stay & eat the free Chaat',
      reaction: 'Free Aloo Tikki secured. You’ll deal with the rishta tomorrow.',
      delta: { mummy: 12, society: 10, peace: -12 },
    },
  },
  {
    id: 'wild-card-cricket',
    character: 'Sharma Uncle’s Bet',
    role: '⚡ WILD CARD • SECRET ENDING RISK',
    avatar: '🏏',
    bgTint: '#DCFCE7',
    isWildCard: true,
    prompt: 'Sharma Uncle mocks you at the park: “My son will clean-bowl you in 1 over!”',
    left: {
      label: '🔥 Bet Reputation In 1v1',
      reaction: 'SIX! SIX! SIX!',
      delta: {},
      secretEndingId: 'wild-cricket-deed',
    },
    right: {
      label: 'Smile & say “My knee hurts”',
      reaction: 'Avoided colony drama, kept your ego mostly intact.',
      delta: { society: -8, peace: 10, sanskaar: 8 },
    },
  },
  {
    id: 'wild-card-dj',
    character: 'Corporate Burnout',
    role: '⚡ WILD CARD • SECRET ENDING RISK',
    avatar: '🎧',
    bgTint: '#EDE9FE',
    isWildCard: true,
    prompt: 'Your boss scheduled a Saturday 8 AM call. Your DJ turntable is glowing in the corner.',
    left: {
      label: '🔥 Quit & Drop Aarti Remix',
      reaction: 'GOING VIRAL ON REELS!',
      delta: {},
      secretEndingId: 'wild-dj-sanskaar',
    },
    right: {
      label: 'Join call on mute',
      reaction: 'Survived corporate life another week. EMI stays paid.',
      delta: { society: 10, mummy: 8, peace: -10 },
    },
  },
  {
    id: 'wild-card-rwa',
    character: 'Society RWA Showdown',
    role: '⚡ WILD CARD • SECRET ENDING RISK',
    avatar: '🏛️',
    bgTint: '#DBEAFE',
    isWildCard: true,
    prompt: 'Society Secretary Uncle is yelling at everyone over guest parking at the Annual Meeting.',
    left: {
      label: '🔥 Grab mic & roast him',
      reaction: 'STANDING OVATION FROM 40 UNCLES!',
      delta: {},
      secretEndingId: 'wild-rwa-president',
    },
    right: {
      label: 'Stay silent & eat Samosa',
      reaction: 'Free meeting samosa + zero responsibility. Peak wisdom.',
      delta: { peace: 12, society: 6, sanskaar: 6 },
    },
  },
  {
    id: 'wild-card-debate',
    character: 'Sunday Dinner Politics',
    role: '⚡ WILD CARD • SECRET ENDING RISK',
    avatar: '📺',
    bgTint: '#FFE4E6',
    isWildCard: true,
    prompt: 'Fufa Ji starts a heated political monologue at dinner. Everyone looks at you nervously.',
    left: {
      label: '🔥 Go full 200dB Debate Mode',
      reaction: 'BREAKING NEWS STUDIO CALLED!',
      delta: {},
      secretEndingId: 'wild-tv-debate',
    },
    right: {
      label: 'Pass him the Raita & nod',
      reaction: 'De-escalated a family civil war with chilled Boondi Raita.',
      delta: { sanskaar: 12, mummy: 10, peace: -8 },
    },
  },
  {
    id: 'wild-card-diwali-safai',
    character: 'Diwali Safai Day 4',
    role: '⚡ WILD CARD • SECRET ENDING RISK',
    avatar: '🏍️',
    bgTint: '#CCFBF1',
    isWildCard: true,
    prompt: 'You’ve been cleaning ceiling fans for 9 hours straight. Your Royal Enfield keys are on the table.',
    left: {
      label: '🔥 Drop jhaadu → Ride to Leh!',
      reaction: 'THE HILLS ARE CALLING!',
      delta: {},
      secretEndingId: 'wild-ladakh-ghost',
    },
    right: {
      label: 'Finish the last fan blade',
      reaction: 'Covered in 2019 dust, but Mummy made your favorite Gajar Halwa!',
      delta: { mummy: 16, sanskaar: 12, peace: -10 },
    },
  },
];
