import React from 'react';
import { Play } from 'lucide-react';
import { getBox, getCol, getRow } from '../lib/sudoku';
import type { GamePhase } from '../types/sudoku';

interface SudokuBoardProps {
  givens: number[];
  values: number[];
  solution: number[];
  notes: number[][];
  selectedIndex: number | null;
  lastErrorIndex: number | null;
  lastPlacedIndex: number | null;
  phase: GamePhase;
  notesMode: boolean;
  highlightMatching: boolean;
  onSelectCell: (index: number) => void;
  onResume: () => void;
}

export const SudokuBoard: React.FC<SudokuBoardProps> = ({
  givens,
  values,
  solution,
  notes,
  selectedIndex,
  lastErrorIndex,
  lastPlacedIndex,
  phase,
  notesMode,
  highlightMatching,
  onSelectCell,
  onResume,
}) => {
  const selectedRow = selectedIndex !== null ? getRow(selectedIndex) : -1;
  const selectedCol = selectedIndex !== null ? getCol(selectedIndex) : -1;
  const selectedBox = selectedIndex !== null ? getBox(selectedIndex) : -1;
  const selectedValue = selectedIndex !== null ? values[selectedIndex] : 0;
  const shouldHighlightNotes = selectedValue !== 0 && (highlightMatching || notesMode);

  return (
    <div className="relative w-full aspect-square select-none">
      <div
        role="grid"
        aria-label="Sudoku puzzle board"
        className="grid grid-cols-9 grid-rows-9 w-full h-full bg-white dark:bg-[#181A1F] border-2 border-[#18181B] dark:border-[#D4D4D8] rounded-xl overflow-hidden shadow-sm"
      >
        {values.map((val, idx) => {
          const r = getRow(idx);
          const c = getCol(idx);
          const b = getBox(idx);
          const cellNotes = notes[idx] || [];

          const isGiven = givens[idx] !== 0;
          const isSelected = idx === selectedIndex;
          const isPeer =
            selectedIndex !== null &&
            !isSelected &&
            (r === selectedRow || c === selectedCol || b === selectedBox);
          const isMatchingNumber =
            highlightMatching &&
            selectedValue !== 0 &&
            val === selectedValue &&
            !isSelected;
          const hasMatchingNote =
            shouldHighlightNotes &&
            val === 0 &&
            cellNotes.includes(selectedValue);
          const isWrong = val !== 0 && !isGiven && val !== solution[idx];
          const isShaking = lastErrorIndex === idx;
          const isPopping = lastPlacedIndex === idx && !isWrong;

          // Subtle structural borders: thick lines after col 2, 5 and row 2, 5
          const borderRight =
            c === 8
              ? ''
              : c === 2 || c === 5
                ? 'border-r-2 border-r-[#18181B] dark:border-r-[#D4D4D8]'
                : 'border-r border-r-[#DFDFD9] dark:border-r-[#2C303A]';

          const borderBottom =
            r === 8
              ? ''
              : r === 2 || r === 5
                ? 'border-b-2 border-b-[#18181B] dark:border-b-[#D4D4D8]'
                : 'border-b border-b-[#DFDFD9] dark:border-b-[#2C303A]';

          // Background surface priority
          let bgClass = 'bg-white dark:bg-[#181A1F]';
          if (isSelected) {
            bgClass = isWrong
              ? 'bg-red-100 dark:bg-red-950/70'
              : 'bg-blue-600/15 dark:bg-blue-500/25';
          } else if (isWrong) {
            bgClass = 'bg-red-50 dark:bg-red-950/40';
          } else if (isMatchingNumber) {
            bgClass = 'bg-blue-600/12 dark:bg-blue-400/20';
          } else if (hasMatchingNote) {
            bgClass = 'bg-blue-600/8 dark:bg-blue-400/14';
          } else if (isPeer) {
            bgClass = 'bg-[#F2F2EE] dark:bg-[#20232B]';
          }

          // Number color
          let textClass = 'text-[#18181B] dark:text-[#F4F4F5] font-semibold';
          if (!isGiven) {
            textClass = isWrong
              ? 'text-[#DC2626] dark:text-[#F87171] font-semibold'
              : 'text-[#2563EB] dark:text-[#60A5FA] font-medium';
          }

          return (
            <button
              key={idx}
              type="button"
              role="gridcell"
              aria-label={`Row ${r + 1} Column ${c + 1}${val ? `, value ${val}` : ', empty'}${isWrong ? ', incorrect' : ''}`}
              aria-selected={isSelected}
              disabled={phase === 'PAUSED'}
              onClick={() => onSelectCell(idx)}
              className={`relative flex items-center justify-center p-0.5 transition-colors duration-100 focus:outline-none focus-visible:z-20 focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-blue-600 dark:focus-visible:ring-blue-400 ${borderRight} ${borderBottom} ${bgClass} ${
                isSelected
                  ? 'z-10 ring-2 ring-inset ring-[#2563EB] dark:ring-[#60A5FA]'
                  : ''
              }`}
            >
              {phase === 'PAUSED' ? null : val !== 0 ? (
                <span
                  className={`font-display tabular-nums leading-none text-[clamp(1.2rem,5vw,1.85rem)] ${textClass} ${
                    isShaking ? 'animate-cell-shake' : isPopping ? 'animate-cell-pop' : ''
                  }`}
                >
                  {val}
                </span>
              ) : cellNotes.length > 0 ? (
                <div
                  aria-hidden="true"
                  className="grid grid-cols-3 grid-rows-3 w-full h-full place-items-center p-[1px]"
                >
                  {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((d) => {
                    const hasNote = cellNotes.includes(d);
                    const matchNote = shouldHighlightNotes && selectedValue === d;
                    return (
                      <span
                        key={d}
                        className={`font-mono tabular-nums text-[clamp(0.54rem,1.9vw,0.72rem)] leading-none flex items-center justify-center ${
                          hasNote
                            ? matchNote
                              ? 'w-[92%] h-[92%] rounded-[3px] bg-[#2563EB] text-white dark:bg-[#60A5FA] dark:text-[#111215] font-bold'
                              : 'text-[#71717A] dark:text-[#A1A1AA] font-medium'
                            : 'opacity-0'
                        }`}
                      >
                        {d}
                      </span>
                    );
                  })}
                </div>
              ) : null}

              {/* Non-hue-only error marker in corner for color-blind accessibility */}
              {phase !== 'PAUSED' && isWrong && (
                <span
                  aria-hidden="true"
                  className="absolute top-0.5 right-1 text-[9px] font-bold leading-none text-[#DC2626] dark:text-[#F87171]"
                >
                  ×
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Pause Veil */}
      {phase === 'PAUSED' && (
        <div className="absolute inset-0 z-20 flex flex-col items-center justify-center rounded-xl bg-[#F6F6F4]/95 dark:bg-[#111215]/95 backdrop-blur-sm border-2 border-[#18181B] dark:border-[#D4D4D8] p-6 text-center">
          <p className="font-display text-xl font-semibold text-[#18181B] dark:text-[#F4F4F5]">
            Game Paused
          </p>
          <p className="mt-1.5 text-sm text-[#52525B] dark:text-[#A1A1AA]">
            Timer is stopped. Resume whenever you are ready.
          </p>
          <button
            type="button"
            onClick={onResume}
            className="mt-5 inline-flex items-center gap-2 min-h-[48px] px-6 py-2.5 rounded-xl bg-[#18181B] text-white dark:bg-[#F4F4F5] dark:text-[#111215] text-sm font-medium hover:opacity-90 active:scale-[0.98] transition whitespace-nowrap"
          >
            <Play className="w-4 h-4 fill-current" />
            Resume Puzzle
          </button>
        </div>
      )}
    </div>
  );
};
