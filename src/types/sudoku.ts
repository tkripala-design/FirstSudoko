export type SymmetryMode = 'rotational' | 'free';

export interface DifficultyPreset {
  id: string;
  name: string;
  clues: number; // Target starting clues (18–45)
  symmetry: SymmetryMode;
  isCustom?: boolean;
  description: string;
}

export type GamePhase = 'PLAYING' | 'PAUSED' | 'WON' | 'GAME_OVER';

export interface MoveSnapshot {
  values: number[];
  notes: number[][];
  mistakes: number;
  liveScore: number;
  scoredCells: number[]; // indices of cells that already awarded placement points
}

export interface ScoreBreakdown {
  baseScore: number;
  difficultyMultiplier: number;
  speedBonus: number;
  accuracyBonus: number;
  hintPenalty: number;
  totalScore: number;
  parSeconds: number;
  accuracyLabel: string;
}

export interface ActiveGameState {
  id: string;
  difficulty: DifficultyPreset;
  actualClues: number;
  givens: number[];      // 81 numbers, 0 = empty, 1-9 = fixed clue
  solution: number[];    // 81 numbers, 1-9
  values: number[];      // 81 numbers, current board values (includes givens)
  notes: number[][];     // 81 arrays of candidate digits (1-9)
  mistakes: number;
  maxMistakes: number;   // Always 3 per game requirement
  hintsUsed: number;
  elapsedSeconds: number;
  phase: GamePhase;
  liveScore: number;
  scoredCells: number[]; // Cells that already granted live points
  history: MoveSnapshot[];
  startedAt: number;
}

export interface CompletedGameRecord {
  id: string;
  difficultyId: string;
  difficultyName: string;
  clues: number;
  won: boolean;
  elapsedSeconds: number;
  mistakes: number;
  hintsUsed: number;
  score: number;
  completedAt: number;
}

export interface UserPreferences {
  theme: 'light' | 'dark';
  soundEnabled: boolean;
  autoClearNotes: boolean;
  highlightMatching: boolean;
}
