import React, { useState } from 'react';
import { ChevronDown, ChevronUp, Play, Plus, Trash2 } from 'lucide-react';
import {
  formatDuration,
  getDifficultyMultiplier,
  getDifficultyTierLabel,
  getParTimeSeconds,
} from '../lib/scoring';
import { BUILT_IN_DIFFICULTIES } from '../lib/sudoku';
import type { CompletedGameRecord, DifficultyPreset, SymmetryMode } from '../types/sudoku';

interface DifficultyManagerProps {
  currentDifficultyId: string;
  customDifficulties: DifficultyPreset[];
  history: CompletedGameRecord[];
  onStartDifficulty: (preset: DifficultyPreset) => void;
  onSaveCustomDifficulty: (preset: DifficultyPreset) => void;
  onDeleteCustomDifficulty: (id: string) => void;
}

export const DifficultyManager: React.FC<DifficultyManagerProps> = ({
  currentDifficultyId,
  customDifficulties,
  history,
  onStartDifficulty,
  onSaveCustomDifficulty,
  onDeleteCustomDifficulty,
}) => {
  const [customName, setCustomName] = useState('');
  const [customClues, setCustomClues] = useState(28);
  const [symmetry, setSymmetry] = useState<SymmetryMode>('rotational');
  const [showBuilder, setShowBuilder] = useState(false);

  const previewMultiplier = getDifficultyMultiplier(customClues);
  const previewPar = getParTimeSeconds(customClues);
  const previewBase = Math.round(1000 * previewMultiplier);
  const previewTier = getDifficultyTierLabel(customClues);

  function getBestForDifficulty(id: string) {
    const wins = history.filter((h) => h.difficultyId === id && h.won);
    if (wins.length === 0) return null;
    const bestScore = Math.max(...wins.map((w) => w.score));
    const bestTime = Math.min(...wins.map((w) => w.elapsedSeconds));
    return { bestScore, bestTime, count: wins.length };
  }

  function handleSaveAndPlay(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = customName.trim() || `Custom ${customClues}`;
    const preset: DifficultyPreset = {
      id: `custom-${Date.now()}`,
      name: trimmed,
      clues: customClues,
      symmetry,
      isCustom: true,
      description: `${previewTier} custom board with ${customClues} starting clues.`,
    };
    onSaveCustomDifficulty(preset);
    onStartDifficulty(preset);
    setCustomName('');
  }

  function handlePlayOnce() {
    const trimmed = customName.trim() || `Custom ${customClues}`;
    const preset: DifficultyPreset = {
      id: `adhoc-${customClues}-${symmetry}`,
      name: trimmed,
      clues: customClues,
      symmetry,
      isCustom: true,
      description: `${previewTier} custom board with ${customClues} starting clues.`,
    };
    onStartDifficulty(preset);
  }

  return (
    <div className="w-full min-w-0 space-y-6">
      {/* Standard Levels — Instant 1-tap start */}
      <section aria-labelledby="standard-levels-heading" className="min-w-0">
        <h3
          id="standard-levels-heading"
          className="font-display text-sm font-semibold text-[#18181B] dark:text-[#F4F4F5]"
        >
          Standard Levels
        </h3>
        <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-3">
          {BUILT_IN_DIFFICULTIES.map((preset) => {
            const mult = getDifficultyMultiplier(preset.clues);
            const par = getParTimeSeconds(preset.clues);
            const best = getBestForDifficulty(preset.id);
            const isCurrent = preset.id === currentDifficultyId;

            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => onStartDifficulty(preset)}
                className={`w-full min-w-0 text-left p-4 rounded-2xl bg-white dark:bg-[#181A1F] border transition active:scale-[0.99] hover:border-[#2563EB] dark:hover:border-[#60A5FA] ${
                  isCurrent
                    ? 'border-[#2563EB] dark:border-[#60A5FA]'
                    : 'border-[#E4E4E0] dark:border-[#2A2D36]'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-baseline gap-2">
                    <span className="font-display text-base font-semibold text-[#18181B] dark:text-[#F4F4F5]">
                      {preset.name}
                    </span>
                    <span className="font-mono tabular-nums text-xs text-[#2563EB] dark:text-[#60A5FA] font-medium">
                      {mult.toFixed(1)}×
                    </span>
                  </div>
                  <span className="inline-flex items-center gap-1 text-xs font-medium text-[#18181B] dark:text-[#F4F4F5]">
                    <Play className="w-3 h-3 fill-current" />
                    Play
                  </span>
                </div>
                <p className="mt-1 text-xs text-[#71717A] dark:text-[#A1A1AA] font-mono tabular-nums">
                  {preset.clues} clues · Par {formatDuration(par)}
                  {best ? ` · Best ${best.bestScore.toLocaleString()}` : ''}
                </p>
                <p className="mt-1.5 text-xs text-[#52525B] dark:text-[#A1A1AA]">
                  {preset.description}
                </p>
              </button>
            );
          })}
        </div>
      </section>

      {/* Saved Custom Levels */}
      {customDifficulties.length > 0 && (
        <section aria-labelledby="saved-custom-heading" className="space-y-3">
          <div className="flex items-baseline justify-between">
            <h3
              id="saved-custom-heading"
              className="font-display text-sm font-semibold text-[#18181B] dark:text-[#F4F4F5]"
            >
              Your Custom Levels
            </h3>
            <span className="font-mono tabular-nums text-xs text-[#71717A] dark:text-[#8E8E98]">
              {customDifficulties.length} saved
            </span>
          </div>

          <div className="divide-y divide-[#E4E4E0] dark:divide-[#262932] rounded-2xl bg-white dark:bg-[#181A1F] border border-[#E4E4E0] dark:border-[#2A2D36] overflow-hidden">
            {customDifficulties.map((preset) => {
              const mult = getDifficultyMultiplier(preset.clues);
              const par = getParTimeSeconds(preset.clues);
              return (
                <div
                  key={preset.id}
                  className="p-3.5 flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <p className="font-medium text-sm text-[#18181B] dark:text-[#F4F4F5] truncate">
                      {preset.name}
                    </p>
                    <p className="mt-0.5 text-xs text-[#71717A] dark:text-[#A1A1AA] font-mono tabular-nums">
                      {preset.clues} clues · {mult.toFixed(1)}× · Par {formatDuration(par)}
                    </p>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => onStartDifficulty(preset)}
                      className="min-h-[44px] px-3.5 py-2 rounded-xl bg-[#18181B] text-white dark:bg-[#F4F4F5] dark:text-[#111215] text-xs font-medium hover:opacity-90 transition whitespace-nowrap"
                    >
                      Play
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteCustomDifficulty(preset.id)}
                      aria-label={`Delete ${preset.name}`}
                      className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-[#71717A] hover:text-[#DC2626] dark:text-[#A1A1AA] dark:hover:text-[#F87171] hover:bg-red-50 dark:hover:bg-red-950/40 transition"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Custom Difficulty Builder (collapsible so New Game stays fast & scannable) */}
      <section className="rounded-2xl bg-white dark:bg-[#181A1F] border border-[#E4E4E0] dark:border-[#2A2D36] overflow-hidden">
        <button
          type="button"
          onClick={() => setShowBuilder((prev) => !prev)}
          aria-expanded={showBuilder}
          className="w-full min-h-[52px] px-5 py-3.5 flex items-center justify-between gap-3 text-left hover:bg-[#F6F6F4]/60 dark:hover:bg-[#22252E]/50 transition"
        >
          <div>
            <p className="font-display text-sm font-semibold text-[#18181B] dark:text-[#F4F4F5]">
              Create Custom Difficulty
            </p>
            <p className="text-xs text-[#71717A] dark:text-[#A1A1AA]">
              Choose exact starting clues (18–45) and grid symmetry
            </p>
          </div>
          {showBuilder ? (
            <ChevronUp className="w-4 h-4 text-[#71717A] shrink-0" />
          ) : (
            <ChevronDown className="w-4 h-4 text-[#71717A] shrink-0" />
          )}
        </button>

        {showBuilder && (
          <form
            onSubmit={handleSaveAndPlay}
            className="px-5 pb-5 pt-3 border-t border-[#ECECE8] dark:border-[#262932] space-y-5"
          >
            <div className="space-y-4">
              <div>
                <label
                  htmlFor="custom-preset-name"
                  className="block text-sm font-medium text-[#18181B] dark:text-[#F4F4F5]"
                >
                  Level Name
                </label>
                <input
                  id="custom-preset-name"
                  type="text"
                  maxLength={28}
                  value={customName}
                  onChange={(e) => setCustomName(e.target.value)}
                  placeholder={`e.g. Commute ${customClues} or Morning Warmup`}
                  className="mt-1.5 w-full min-h-[44px] px-3.5 py-2 rounded-xl bg-[#F6F6F4] dark:bg-[#111215] border border-[#DFDFD9] dark:border-[#2C303A] text-sm text-[#18181B] dark:text-[#F4F4F5] placeholder:text-[#A1A1AA] focus:outline-none focus:border-[#2563EB] dark:focus:border-[#60A5FA]"
                />
              </div>

              <div>
                <div className="flex items-baseline justify-between">
                  <label
                    htmlFor="custom-clues-slider"
                    className="text-sm font-medium text-[#18181B] dark:text-[#F4F4F5]"
                  >
                    Starting Clues
                  </label>
                  <span className="font-mono tabular-nums text-sm font-semibold text-[#2563EB] dark:text-[#60A5FA]">
                    {customClues} clues · {previewTier}
                  </span>
                </div>
                <input
                  id="custom-clues-slider"
                  type="range"
                  min={18}
                  max={45}
                  step={1}
                  value={customClues}
                  onChange={(e) => setCustomClues(Number(e.target.value))}
                  className="mt-3 w-full accent-[#2563EB] dark:accent-[#60A5FA] h-2 cursor-pointer"
                />
                <div className="mt-1.5 flex justify-between text-xs text-[#71717A] dark:text-[#8E8E98]">
                  <span>18 (Extreme)</span>
                  <span>31 (Medium)</span>
                  <span>45 (Gentle)</span>
                </div>
              </div>

              <div>
                <span className="block text-sm font-medium text-[#18181B] dark:text-[#F4F4F5]">
                  Clue Symmetry
                </span>
                <div className="mt-2 grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-[#F6F6F4] dark:bg-[#111215] border border-[#E4E4E0] dark:border-[#2A2D36]">
                  <button
                    type="button"
                    onClick={() => setSymmetry('rotational')}
                    className={`min-h-[40px] min-w-0 px-2 py-1.5 rounded-lg text-xs font-medium transition truncate ${
                      symmetry === 'rotational'
                        ? 'bg-white dark:bg-[#22252E] text-[#18181B] dark:text-[#F4F4F5] shadow-xs'
                        : 'text-[#52525B] dark:text-[#A1A1AA] hover:text-[#18181B] dark:hover:text-[#F4F4F5]'
                    }`}
                  >
                    180° Symmetric
                  </button>
                  <button
                    type="button"
                    onClick={() => setSymmetry('free')}
                    className={`min-h-[40px] min-w-0 px-2 py-1.5 rounded-lg text-xs font-medium transition truncate ${
                      symmetry === 'free'
                        ? 'bg-white dark:bg-[#22252E] text-[#18181B] dark:text-[#F4F4F5] shadow-xs'
                        : 'text-[#52525B] dark:text-[#A1A1AA] hover:text-[#18181B] dark:hover:text-[#F4F4F5]'
                    }`}
                  >
                    Free Layout
                  </button>
                </div>
              </div>
            </div>

            {/* Live Formula Preview */}
            <div className="pt-4 border-t border-[#ECECE8] dark:border-[#262932] grid grid-cols-3 gap-4 text-sm">
              <div>
                <p className="text-xs text-[#71717A] dark:text-[#8E8E98]">Multiplier</p>
                <p className="mt-0.5 font-mono tabular-nums font-semibold text-[#18181B] dark:text-[#F4F4F5]">
                  {previewMultiplier.toFixed(1)}×
                </p>
              </div>
              <div>
                <p className="text-xs text-[#71717A] dark:text-[#8E8E98]">Base Score</p>
                <p className="mt-0.5 font-mono tabular-nums font-semibold text-[#18181B] dark:text-[#F4F4F5]">
                  {previewBase.toLocaleString()}
                </p>
              </div>
              <div>
                <p className="text-xs text-[#71717A] dark:text-[#8E8E98]">Par Time</p>
                <p className="mt-0.5 font-mono tabular-nums font-semibold text-[#18181B] dark:text-[#F4F4F5]">
                  {formatDuration(previewPar)}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="submit"
                className="flex-1 min-h-[48px] inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#2563EB] text-white dark:bg-[#3B82F6] text-sm font-medium hover:opacity-95 active:scale-[0.98] transition whitespace-nowrap"
              >
                <Plus className="w-4 h-4" />
                Save &amp; Start
              </button>
              <button
                type="button"
                onClick={handlePlayOnce}
                className="min-h-[48px] px-4 py-2.5 rounded-xl border border-[#E4E4E0] dark:border-[#2A2D36] text-sm font-medium text-[#18181B] dark:text-[#F4F4F5] hover:bg-[#F6F6F4] dark:hover:bg-[#22252E] transition whitespace-nowrap"
              >
                Play Once
              </button>
            </div>
          </form>
        )}
      </section>
    </div>
  );
};
