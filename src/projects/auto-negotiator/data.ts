import { BattleMove, CityConfig } from './types';

export const CITIES: CityConfig[] = [
  {
    id: 'mumbai',
    name: 'Mumbai',
    emoji: '🌊',
    difficulty: 'MEDIUM',
    route: 'Bandra West → Andheri (3.2 km)',
    fairMeter: 52,
    startFare: 190,
    targetFare: 70,
    driverName: 'Suresh Auto-Wala',
    introQuote: '“Meter down? Arre boss, rain chalu hai! ₹190 fix!”',
    accent: '#0EA5E9',
  },
  {
    id: 'bangalore',
    name: 'Bangalore',
    emoji: '🌧️',
    difficulty: 'HARD',
    route: 'Indiranagar → Koramangala (3.5 km)',
    fairMeter: 55,
    startFare: 260,
    targetFare: 80,
    driverName: 'Raju Anna (Lv. 99)',
    introQuote: '“One-and-half saar! Silk Board traffic + return empty! ₹260!”',
    accent: '#10B981',
  },
  {
    id: 'delhi',
    name: 'Delhi NCR',
    emoji: '🔥',
    difficulty: 'NIGHTMARE',
    route: 'Hauz Khas → Saket (3.4 km)',
    fairMeter: 50,
    startFare: 300,
    targetFare: 85,
    driverName: 'Vicky Bhaiya (Final Boss)',
    introQuote: '“₹300 lagega bhaiya, baithna hai toh baitho warna aage badho!”',
    accent: '#EF4444',
  },
];

export const BATTLE_MOVES: BattleMove[] = [
  {
    id: 'walk-away',
    name: 'Fake Walk Away',
    emoji: '🚶',
    desc: 'Massive fare drop! Risky if patience is low.',
    maxUses: 2,
    fareMin: 45,
    fareMax: 65,
    patienceDelta: -18,
    bg: '#FEF3C7',
    quotes: [
      '“Arre ruko ruko saar! Itna gussa kyun?! Accha kam kar diya!”',
      '“Oye hero! Aao baitho, thoda adjust kar raha hoon!”',
    ],
  },
  {
    id: 'local-lingo',
    name: 'Local Lingo Flex',
    emoji: '🗣️',
    desc: '“Anna / Dada / Bhaiya!” Restores Patience + cuts fare!',
    maxUses: 2,
    fareMin: 18,
    fareMax: 28,
    patienceDelta: 24,
    bg: '#D1FAE5',
    quotes: [
      '“Arre aap apna local aadmi ho! Pehle bolna tha na!”',
      '“Wah! Respect mila. Chalo thoda discount lelo!”',
    ],
  },
  {
    id: 'uber-screen',
    name: 'Flash Uber/Rapido',
    emoji: '📱',
    desc: 'Show ₹58 app fare. Big cut, annoys Bhaiya!',
    maxUses: 3,
    fareMin: 30,
    fareMax: 42,
    patienceDelta: -22,
    bg: '#DBEAFE',
    quotes: [
      '“Toh Uber wala cancel karega 4 baar! Phir mere paas hi aaoge!”',
      '“App mein AC-waala map dikhata hai, asli sadak dekho!”',
    ],
  },
  {
    id: 'student-card',
    name: '“Student Hoon Bhaiya”',
    emoji: '🎒',
    desc: 'Emotional damage! Decent discount, small patience hit.',
    maxUses: 2,
    fareMin: 28,
    fareMax: 40,
    patienceDelta: -12,
    bg: '#FCE7F3',
    quotes: [
      '“Mera beta bhi engineering kar raha hai... accha chalo kam kiya!”',
      '“Roz sab student ban jaate hain auto dekh ke! Theek hai lelo!”',
    ],
  },
  {
    id: 'exact-change',
    name: 'Offer Exact Chutta',
    emoji: '🪙',
    desc: 'No ₹500 note drama! Boosts Patience + cuts fare.',
    maxUses: 1,
    fareMin: 20,
    fareMax: 30,
    patienceDelta: 20,
    bg: '#EDE9FE',
    quotes: [
      '“Subah se sab ₹500 ka note de rahe hain! Chutta hai toh ₹25 kam!”',
    ],
  },
];

export interface FareGrade {
  grade: string;
  title: string;
  emoji: string;
  color: string;
  roast: string;
}

export function getFareGrade(paidFare: number, targetFare: number): FareGrade {
  if (paidFare <= targetFare) {
    return {
      grade: 'S-TIER',
      title: 'Certified Local Legend',
      emoji: '👑',
      color: '#10B981',
      roast: 'Auto Bhaiya respected you so much he turned ON the meter AND played Kishore Kumar.',
    };
  }
  if (paidFare <= targetFare + 35) {
    return {
      grade: 'A-TIER',
      title: 'Street-Smart Commuter',
      emoji: '😎',
      color: '#3B82F6',
      roast: 'Solid bargaining! Slightly above meter, zero ego bruised.',
    };
  }
  if (paidFare <= targetFare + 90) {
    return {
      grade: 'B-TIER',
      title: 'NRI Tourist Tax Paid',
      emoji: '😅',
      color: '#F59E0B',
      roast: 'Bhaiya definitely bought his entire stand cutting chai with your extra ₹80.',
    };
  }
  return {
    grade: 'F-TIER',
    title: 'Looted In Broad Daylight',
    emoji: '🤡',
    color: '#EF4444',
    roast: 'Bhaiya is telling all the other auto drivers about you right now.',
  };
}
