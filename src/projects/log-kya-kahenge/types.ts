export type MeterKey = 'sanskaar' | 'mummy' | 'society' | 'peace';

export interface Meters {
  sanskaar: number;
  mummy: number;
  society: number;
  peace: number;
}

export interface ChoiceEffect {
  label: string;
  reaction: string;
  delta: Partial<Meters>;
  /** Optional instant secret ending triggered by choosing this wild option */
  secretEndingId?: string;
}

export interface DilemmaCard {
  id: string;
  character: string;
  role: string;
  avatar: string;
  bgTint: string;
  prompt: string;
  isWildCard?: boolean;
  left: ChoiceEffect;
  right: ChoiceEffect;
}

export type EndingCategory = 'meter' | 'combo' | 'wildcard' | 'milestone';

export interface EndingInfo {
  id: string;
  category: EndingCategory;
  meter?: MeterKey;
  type?: 'low' | 'high';
  hint: string;
  emoji: string;
  title: string;
  description: string;
  color: string;
}
