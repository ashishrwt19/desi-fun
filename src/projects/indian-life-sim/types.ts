export type StatKey = 'health' | 'wealth' | 'family' | 'joy';

export interface LifeStats {
  health: number;
  wealth: number;
  family: number;
  joy: number;
}

export type LifeStageId =
  | 'baby'
  | 'childhood'
  | 'teen'
  | 'college'
  | 'hustle'
  | 'midlife'
  | 'golden';

export type MiniGameType =
  | 'baby-destiny'
  | 'board-exam'
  | 'hr-interview'
  | 'joota-chupai'
  | 'sensex-timing';

export interface LifeChoice {
  id: string;
  label: string;
  emoji: string;
  sublabel?: string;
  headline: string;
  response: string;
  delta: Partial<LifeStats>;
  addTrait?: string;
  /** Optional immediate special ending if player takes a wild life branch */
  endingId?: string;
  /** Optional minimum/required trait to highlight */
  tag?: string;
}

export interface LifeChapter {
  id: string;
  age: number;
  stage: LifeStageId;
  title: string;
  avatar: string;
  prompt: string;
  /** If set, renders an embedded interactive mini-game instead of static choices */
  miniGame?: MiniGameType;
  choices?: LifeChoice[];
}

export interface MiniGameOutcome {
  headline: string;
  response: string;
  emoji: string;
  delta: Partial<LifeStats>;
  addTrait?: string;
  endingId?: string;
}

export type EndingGroup = 'youth' | 'career' | 'collapse' | 'moksha';

export interface LifeEnding {
  id: string;
  group: EndingGroup;
  emoji: string;
  title: string;
  subtitle: string;
  epilogue: string;
  hint: string;
  color: string;
  bg: string;
}

export interface TimelineEntry {
  age: number;
  emoji: string;
  summary: string;
}
