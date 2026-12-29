import type { ScoreBreakdown } from '../types/sudoku';

/**
 * Smoothly derives difficulty multiplier (0.8x to 4.8x) from starting clue count (18..45).
 * Fewer clues = exponentially more deduction = higher multiplier.
 */
export function getDifficultyMultiplier(clues: number): number {
  const clamped = Math.max(18, Math.min(45, clues));
  // Reference points: 38 -> 1.0, 31 -> 1.8, 26 -> 2.8, 22 -> 4.0
  const emptyCells = 81 - clamped;
  const normalized = (emptyCells - 43) / 16; // 0 at 38 clues (43 empty), 1 at 22 clues (59 empty)
  const raw = Math.max(0.75, 1.0 + normalized * 2.1 + Math.max(0, normalized) ** 2 * 0.9);
  return Math.round(raw * 10) / 10;
}

/**
 * Target par solving time in seconds scaled smoothly to the number of empty cells.
 * Easy (38 clues): ~300s (5 min)
 * Medium (31 clues): ~540s (9 min)
 * Hard (26 clues): ~840s (14 min)
 * Expert (22 clues): ~1200s (20 min)
 */
export function getParTimeSeconds(clues: number): number {
  const clamped = Math.max(18, Math.min(45, clues));
  const emptyCells = 81 - clamped;
  const difficultyFactor = Math.max(0.6, (emptyCells - 35) / 10);
  const seconds = Math.round((emptyCells * 5.5 + difficultyFactor ** 2 * 140) / 30) * 30;
  return Math.max(180, seconds);
}

/**
 * Points awarded immediately when placing a correct digit during play.
 */
export function getCellPlacementPoints(clues: number, elapsedSeconds: number): number {
  const multiplier = getDifficultyMultiplier(clues);
  const par = getParTimeSeconds(clues);
  const paceBoost = elapsedSeconds <= par ? 1.2 : Math.max(0.75, 1.2 - (elapsedSeconds - par) / (par * 3));
  return Math.round(25 * multiplier * paceBoost);
}

/**
 * Full transparent score breakdown computed on puzzle completion (or live preview).
 */
export function calculateFinalScore(params: {
  clues: number;
  elapsedSeconds: number;
  mistakes: number;
  hintsUsed: number;
}): ScoreBreakdown {
  const { clues, elapsedSeconds, mistakes, hintsUsed } = params;
  const difficultyMultiplier = getDifficultyMultiplier(clues);
  const parSeconds = getParTimeSeconds(clues);

  // Base difficulty completion score (e.g. Easy ~1,000, Medium ~1,800, Hard ~2,800, Expert ~4,000)
  const baseScore = Math.round(1000 * difficultyMultiplier);

  // Speed bonus: up to 100% of base score if solved in <= 40% of par time,
  // smoothly tapering down to 10% floor for methodical solves.
  const timeRatio = elapsedSeconds / Math.max(1, parSeconds);
  let speedFactor: number;
  if (timeRatio <= 0.4) {
    speedFactor = 1.0;
  } else if (timeRatio <= 1.0) {
    // 1.0 down to 0.45 at par time
    speedFactor = 1.0 - ((timeRatio - 0.4) / 0.6) * 0.55;
  } else {
    // 0.45 tapering smoothly toward 0.08
    speedFactor = Math.max(0.08, 0.45 * Math.exp(-(timeRatio - 1.0) * 0.85));
  }
  const speedBonus = Math.round(baseScore * speedFactor);

  // Accuracy bonus based on mistakes (0 = Flawless +25%, 1 = Clean +10%, 2 = Steady 0%)
  let accuracyFactor = 0;
  let accuracyLabel = '2 Mistakes';
  if (mistakes === 0) {
    accuracyFactor = 0.25;
    accuracyLabel = 'Flawless (0 mistakes)';
  } else if (mistakes === 1) {
    accuracyFactor = 0.1;
    accuracyLabel = 'Clean (1 mistake)';
  }
  const accuracyBonus = Math.round(baseScore * accuracyFactor);

  // Hint penalty
  const hintPenalty = hintsUsed * Math.round(150 * difficultyMultiplier);

  const totalScore = Math.max(100, baseScore + speedBonus + accuracyBonus - hintPenalty);

  return {
    baseScore,
    difficultyMultiplier,
    speedBonus,
    accuracyBonus,
    hintPenalty,
    totalScore,
    parSeconds,
    accuracyLabel,
  };
}

export function formatDuration(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const hrs = Math.floor(safe / 3600);
  const mins = Math.floor((safe % 3600) / 60);
  const secs = safe % 60;
  const mm = String(mins).padStart(2, '0');
  const ss = String(secs).padStart(2, '0');
  if (hrs > 0) {
    return `${hrs}:${mm}:${ss}`;
  }
  return `${mm}:${ss}`;
}

export function getDifficultyTierLabel(clues: number): string {
  if (clues >= 36) return 'Relaxed';
  if (clues >= 29) return 'Balanced';
  if (clues >= 24) return 'Challenging';
  return 'Master';
}
