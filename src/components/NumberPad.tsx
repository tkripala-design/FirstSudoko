import React from 'react';
import { Eraser, Lightbulb, Pencil, Undo2 } from 'lucide-react';

interface NumberPadProps {
  notesMode: boolean;
  canUndo: boolean;
  remainingCounts: Record<number, number>;
  disabled: boolean;
  onDigitPress: (digit: number) => void;
  onUndo: () => void;
  onErase: () => void;
  onToggleNotes: () => void;
  onHint: () => void;
  onAutoFillNotes: () => void;
}

export const NumberPad: React.FC<NumberPadProps> = ({
  notesMode,
  canUndo,
  remainingCounts,
  disabled,
  onDigitPress,
  onUndo,
  onErase,
  onToggleNotes,
  onHint,
  onAutoFillNotes,
}) => {
  return (
    <div className="w-full space-y-3">
      {/* Primary Action Toolbar — 4 ergonomic thumb targets (>=48px) */}
      <div className="grid grid-cols-4 gap-2">
        <button
          type="button"
          onClick={onUndo}
          disabled={disabled || !canUndo}
          className="min-h-[48px] flex flex-col items-center justify-center gap-0.5 rounded-xl bg-white dark:bg-[#181A1F] border border-[#E4E4E0] dark:border-[#2A2D36] text-[#18181B] dark:text-[#F4F4F5] hover:bg-[#EFEFEB] dark:hover:bg-[#22252E] active:scale-[0.97] disabled:opacity-40 disabled:pointer-events-none transition"
        >
          <Undo2 className="w-[18px] h-[18px]" />
          <span className="text-[11px] font-medium leading-tight whitespace-nowrap">Undo</span>
        </button>

        <button
          type="button"
          onClick={onErase}
          disabled={disabled}
          className="min-h-[48px] flex flex-col items-center justify-center gap-0.5 rounded-xl bg-white dark:bg-[#181A1F] border border-[#E4E4E0] dark:border-[#2A2D36] text-[#18181B] dark:text-[#F4F4F5] hover:bg-[#EFEFEB] dark:hover:bg-[#22252E] active:scale-[0.97] disabled:opacity-40 disabled:pointer-events-none transition"
        >
          <Eraser className="w-[18px] h-[18px]" />
          <span className="text-[11px] font-medium leading-tight whitespace-nowrap">Erase</span>
        </button>

        <button
          type="button"
          onClick={onToggleNotes}
          disabled={disabled}
          aria-pressed={notesMode}
          className={`min-h-[48px] flex flex-col items-center justify-center gap-0.5 rounded-xl border active:scale-[0.97] disabled:opacity-40 disabled:pointer-events-none transition ${
            notesMode
              ? 'bg-[#2563EB] border-[#2563EB] text-white dark:bg-[#3B82F6] dark:border-[#3B82F6]'
              : 'bg-white dark:bg-[#181A1F] border-[#E4E4E0] dark:border-[#2A2D36] text-[#18181B] dark:text-[#F4F4F5] hover:bg-[#EFEFEB] dark:hover:bg-[#22252E]'
          }`}
        >
          <Pencil className="w-[18px] h-[18px]" />
          <span className="text-[11px] font-medium leading-tight whitespace-nowrap">
            {notesMode ? 'Notes On' : 'Notes Off'}
          </span>
        </button>

        <button
          type="button"
          onClick={onHint}
          disabled={disabled}
          className="min-h-[48px] flex flex-col items-center justify-center gap-0.5 rounded-xl bg-white dark:bg-[#181A1F] border border-[#E4E4E0] dark:border-[#2A2D36] text-[#18181B] dark:text-[#F4F4F5] hover:bg-[#EFEFEB] dark:hover:bg-[#22252E] active:scale-[0.97] disabled:opacity-40 disabled:pointer-events-none transition"
        >
          <Lightbulb className="w-[18px] h-[18px]" />
          <span className="text-[11px] font-medium leading-tight whitespace-nowrap">Hint</span>
        </button>
      </div>

      {/* Digit Keypad: 5-col on mobile (>=60x52px hitboxes), 3x3 numpad on desktop */}
      <div className="grid grid-cols-5 lg:grid-cols-3 gap-2">
        {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((digit) => {
          const left = remainingCounts[digit] ?? 0;
          const isComplete = left === 0;
          return (
            <button
              key={digit}
              type="button"
              disabled={disabled}
              onClick={() => onDigitPress(digit)}
              aria-label={`Enter ${digit}${notesMode ? ' as note' : ''}, ${left} remaining`}
              className={`min-h-[52px] lg:min-h-[58px] flex flex-col items-center justify-center rounded-xl border transition active:scale-[0.96] disabled:pointer-events-none ${
                isComplete && !notesMode
                  ? 'bg-[#EFEFEB]/60 dark:bg-[#16181D] border-transparent text-[#A1A1AA] dark:text-[#52525B]'
                  : notesMode
                    ? 'bg-white dark:bg-[#181A1F] border-blue-200 dark:border-blue-900/70 text-[#2563EB] dark:text-[#60A5FA] hover:bg-blue-50/70 dark:hover:bg-blue-950/40'
                    : 'bg-white dark:bg-[#181A1F] border-[#E4E4E0] dark:border-[#2A2D36] text-[#18181B] dark:text-[#F4F4F5] hover:bg-[#EFEFEB] dark:hover:bg-[#22252E]'
              }`}
            >
              <span className="font-display tabular-nums text-xl lg:text-2xl font-semibold leading-none">
                {digit}
              </span>
              <span className="mt-1 font-mono tabular-nums text-[10px] leading-none text-[#71717A] dark:text-[#8E8E98]">
                {isComplete ? 'Done' : left}
              </span>
            </button>
          );
        })}

        {/* Mobile 10th slot: Auto-Fill Notes helper so the 5x2 grid is visually symmetrical */}
        <button
          type="button"
          disabled={disabled}
          onClick={onAutoFillNotes}
          title="Fill legal candidate notes for selected empty cell"
          className="lg:hidden min-h-[52px] flex flex-col items-center justify-center rounded-xl border border-dashed border-[#D4D4CE] dark:border-[#323642] text-[#52525B] dark:text-[#A1A1AA] hover:bg-[#EFEFEB] dark:hover:bg-[#22252E] active:scale-[0.96] disabled:opacity-40 transition"
        >
          <span className="text-[11px] font-medium leading-tight">Auto</span>
          <span className="text-[10px] leading-tight text-[#71717A] dark:text-[#8E8E98]">Notes</span>
        </button>
      </div>

      {/* Desktop subtle secondary utility row */}
      <div className="hidden lg:flex items-center justify-between pt-1 text-xs text-[#71717A] dark:text-[#8E8E98]">
        <button
          type="button"
          disabled={disabled}
          onClick={onAutoFillNotes}
          className="hover:text-[#18181B] dark:hover:text-[#F4F4F5] underline underline-offset-4 disabled:opacity-40 transition"
        >
          Fill cell candidates
        </button>
        <span className="font-mono">Keys: 1–9 · N notes · Z undo</span>
      </div>
    </div>
  );
};
