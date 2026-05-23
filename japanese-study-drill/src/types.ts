export type Word = {
  id: string;
  jp: string;
  reading: string;
  pt: string[];
};

export type WordStats = {
  correct: number;
  wrong: number;
};

export type Direction = 'jpn-to-pt' | 'pt-to-jpn';
export type DirectionLock = 'both' | Direction;

export type DrillState = {
  words: Word[];
  allStats: Record<string, WordStats>;
  current: Word;
  direction: Direction;
  hint: string | null;
  session: { correct: number; wrong: number; seen: number };
  directionLock: DirectionLock;
};