import React from 'react';
import { Award, RotateCcw, Plus, XCircle } from 'lucide-react';
import { formatDuration } from '../lib/scoring';
import type { ScoreBreakdown } from '../types/sudoku';

interface VictoryModalProps {
  difficultyName: string;
  clues: number;
  elapsedSeconds: number;
  mistakes: number;
  hintsUsed: number;
  breakdown: ScoreBreakdown;
  isNewBest: boolean;
  onNewPuzzle: () => void;
  onClose: () => void;
}

export const VictoryModal: React.FC<VictoryModalProps> = ({
  difficultyName,
  clues,
  elapsedSeconds,
  mistakes,
  hintsUsed,
  breakdown,
  isNewBest,
  onNewPuzzle,
  onClose,
}) => {
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="victory-title"
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/45 backdrop-blur-xs p-0 sm:p-4"
    >
      <div className="w-full sm:max-w-md rounded-t-3xl sm:rounded-2xl bg-white dark:bg-[#181A1F] border-t sm:border border-[#E4E4E0] dark:border-[#2A2D36] p-6 shadow-xl">
        <div className="w-10 h-1 bg-[#D4D4CE] dark:bg-[#323642] rounded-full mx-auto mb-4 sm:hidden" />

        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-xs font-medium text-[#2563EB] dark:text-[#60A5FA]">
              {isNewBest ? 'New Personal Best' : 'Puzzle Completed'}
            </p>
            <h2
              id="victory-title"
              className="mt-1 font-display text-2xl font-bold tracking-tight text-[#18181B] dark:text-[#F4F4F5]"
            >
              {breakdown.totalScore.toLocaleString()} pts
            </h2>
            <p className="mt-1 text-xs text-[#71717A] dark:text-[#A1A1AA]">
              {difficultyName} · {clues} clues · {formatDuration(elapsedSeconds)}
            </p>
          </div>
          <div className="w-11 h-11 rounded-xl bg-[#F6F6F4] dark:bg-[#22252E] flex items-center justify-center text-[#2563EB] dark:text-[#60A5FA] shrink-0">
            <Award className="w-6 h-6" />
          </div>
        </div>

        {/* Itemized Score Breakdown */}
        <div className="mt-5 pt-4 border-t border-[#ECECE8] dark:border-[#262932] space-y-2.5 text-sm">
          <div className="flex items-center justify-between">
            <span className="text-[#52525B] dark:text-[#A1A1AA]">
              Difficulty base ({breakdown.difficultyMultiplier.toFixed(1)}×)
            </span>
            <span className="font-mono tabular-nums font-medium text-[#18181B] dark:text-[#F4F4F5]">
              +{breakdown.baseScore.toLocaleString()}
            </span>
          </div>

          <div className="flex items-center justify-between">
            <span className="text-[#52525B] dark:text-[#A1A1AA]">
              Speed bonus (par {formatDuration(breakdown.parSeconds)})
            </span>
            <span className="font-mono tabular-nums font-medium text-[#18181B] dark:text-[#F4F4F5]">
              +{breakdown.speedBonus.toLocaleString()}
            </span>
          </div>

          <div className="flex items-center justify-between">
            <span className="text-[#52525B] dark:text-[#A1A1AA]">
              Accuracy · {breakdown.accuracyLabel}
            </span>
            <span className="font-mono tabular-nums font-medium text-[#18181B] dark:text-[#F4F4F5]">
              +{breakdown.accuracyBonus.toLocaleString()}
            </span>
          </div>

          {hintsUsed > 0 && (
            <div className="flex items-center justify-between">
              <span className="text-[#52525B] dark:text-[#A1A1AA]">
                Hints used ({hintsUsed})
              </span>
              <span className="font-mono tabular-nums font-medium text-[#DC2626] dark:text-[#F87171]">
                -{breakdown.hintPenalty.toLocaleString()}
              </span>
            </div>
          )}

          <div className="pt-2.5 border-t border-[#ECECE8] dark:border-[#262932] flex items-center justify-between text-sm font-semibold">
            <span className="text-[#18181B] dark:text-[#F4F4F5]">Final Score</span>
            <span className="font-mono tabular-nums text-[#2563EB] dark:text-[#60A5FA]">
              {breakdown.totalScore.toLocaleString()}
            </span>
          </div>
        </div>

        <div className="mt-4 flex items-center justify-between text-xs text-[#71717A] dark:text-[#A1A1AA]">
          <span>Mistakes: {mistakes} / 3</span>
          <span>Time: {formatDuration(elapsedSeconds)}</span>
        </div>

        <div className="mt-6 grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={onClose}
            className="min-h-[48px] px-4 py-2.5 rounded-xl border border-[#E4E4E0] dark:border-[#2A2D36] text-sm font-medium text-[#18181B] dark:text-[#F4F4F5] hover:bg-[#F6F6F4] dark:hover:bg-[#22252E] transition whitespace-nowrap"
          >
            Review Board
          </button>
          <button
            type="button"
            onClick={onNewPuzzle}
            className="min-h-[48px] inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#18181B] text-white dark:bg-[#F4F4F5] dark:text-[#111215] text-sm font-medium hover:opacity-90 active:scale-[0.98] transition whitespace-nowrap"
          >
            <Plus className="w-4 h-4" />
            Play Again
          </button>
        </div>
      </div>
    </div>
  );
};

interface GameOverModalProps {
  difficultyName: string;
  elapsedSeconds: number;
  filledCount: number;
  totalEmpty: number;
  onRetrySame: () => void;
  onNewPuzzle: () => void;
}

export const GameOverModal: React.FC<GameOverModalProps> = ({
  difficultyName,
  elapsedSeconds,
  filledCount,
  totalEmpty,
  onRetrySame,
  onNewPuzzle,
}) => {
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="gameover-title"
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/45 backdrop-blur-xs p-0 sm:p-4"
    >
      <div className="w-full sm:max-w-md rounded-t-3xl sm:rounded-2xl bg-white dark:bg-[#181A1F] border-t sm:border border-[#E4E4E0] dark:border-[#2A2D36] p-6 shadow-xl">
        <div className="w-10 h-1 bg-[#D4D4CE] dark:bg-[#323642] rounded-full mx-auto mb-4 sm:hidden" />

        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-xs font-medium text-[#DC2626] dark:text-[#F87171]">
              Mistake Limit Reached · 3 / 3
            </p>
            <h2
              id="gameover-title"
              className="mt-1 font-display text-2xl font-bold tracking-tight text-[#18181B] dark:text-[#F4F4F5]"
            >
              Game Over
            </h2>
            <p className="mt-1 text-sm text-[#52525B] dark:text-[#A1A1AA]">
              You solved {filledCount} of {totalEmpty} cells on {difficultyName} in{' '}
              <span className="font-mono tabular-nums">{formatDuration(elapsedSeconds)}</span>.
            </p>
          </div>
          <div className="w-11 h-11 rounded-xl bg-red-50 dark:bg-red-950/50 flex items-center justify-center text-[#DC2626] dark:text-[#F87171] shrink-0">
            <XCircle className="w-6 h-6" />
          </div>
        </div>

        <div className="mt-6 grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={onRetrySame}
            className="min-h-[48px] inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-[#E4E4E0] dark:border-[#2A2D36] text-sm font-medium text-[#18181B] dark:text-[#F4F4F5] hover:bg-[#F6F6F4] dark:hover:bg-[#22252E] transition whitespace-nowrap"
          >
            <RotateCcw className="w-4 h-4" />
            Retry Board
          </button>
          <button
            type="button"
            onClick={onNewPuzzle}
            className="min-h-[48px] inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#18181B] text-white dark:bg-[#F4F4F5] dark:text-[#111215] text-sm font-medium hover:opacity-90 active:scale-[0.98] transition whitespace-nowrap"
          >
            <Plus className="w-4 h-4" />
            New Puzzle
          </button>
        </div>
      </div>
    </div>
  );
};
