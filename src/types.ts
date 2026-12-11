export type MicroGameId =
  | 'boiling-milk'
  | 'papa-coming'
  | 'water-motor'
  | 'chappal-dodge'
  | 'free-dhaniya'
  | 'tv-signal'
  | 'ac-thermostat'
  | 'rishtedaar-dodge';

export interface MicroGameMeta {
  id: MicroGameId;
  emoji: string;
  title: string;
  command: string;
  hint: string;
  durationMs: number;
  accent: string;
  bgTint: string;
}

export interface MicroGameProps {
  speedMultiplier: number;
  durationMs: number;
  onWin: (message?: string) => void;
  onFail: (message?: string) => void;
}

export interface RoundRecord {
  gameId: MicroGameId;
  emoji: string;
  title: string;
  won: boolean;
  message: string;
}

export interface HubGameCard {
  id: string;
  title: string;
  subtitle: string;
  emoji: string;
  badge?: string;
  status: 'live' | 'soon';
  bg: string;
  accent: string;
  teaserQuote: string;
  initialVotes: number;
}
