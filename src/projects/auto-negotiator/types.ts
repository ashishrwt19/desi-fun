export type CityId = 'mumbai' | 'bangalore' | 'delhi';

export interface CityConfig {
  id: CityId;
  name: string;
  emoji: string;
  difficulty: string;
  route: string;
  fairMeter: number;
  startFare: number;
  targetFare: number;
  introQuote: string;
  driverName: string;
  accent: string;
}

export interface BattleMove {
  id: string;
  name: string;
  emoji: string;
  desc: string;
  maxUses: number;
  fareMin: number;
  fareMax: number;
  patienceDelta: number;
  quotes: string[];
  bg: string;
}

export interface BattleLogEntry {
  id: number;
  actor: 'you' | 'bhaiya' | 'system';
  text: string;
}
