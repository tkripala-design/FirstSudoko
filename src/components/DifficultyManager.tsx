import React, { useState } from 'react';
import { Play, Plus, Trash2 } from 'lucide-react';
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
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-10">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#18181B] dark:text-[#F4F4F5] text-balance">
          Difficulty Levels
        </h1>
        <p className="mt-1.5 text-sm text-[#52525B] dark:text-[#A1A1AA] max-w-2xl">
          Choose a classic difficulty or craft your own custom preset. Every generated board is verified to have a single unique solution.
        </p>
      </div>

      {/* Built-in Presets */}
      <section aria-labelledby="standard-levels-heading">
        <h2
          id="standard-levels-heading"
          className="font-display text-base font-semibold text-[#18181B] dark:text-[#F4F4F5]"
        >
          Standard Levels
        </h2>
        <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {BUILT_IN_DIFFICULTIES.map((preset) => {
            const mult = getDifficultyMultiplier(preset.clues);
            const par = getParTimeSeconds(preset.clues);
            const best = getBestForDifficulty(preset.id);
            const isCurrent = preset.id === currentDifficultyId;

            return (
              <div
                key={preset.id}
                className={`flex flex-col justify-between p-5 rounded-2xl bg-white dark:bg-[#181A1F] border transition ${
                  isCurrent
                    ? 'border-[#2563EB] dark:border-[#60A5FA]'
                    : 'border-[#E4E4E0] dark:border-[#2A2D36]'
                }`}
              >
                <div>
                  <div className="flex items-baseline justify-between gap-2">
                    <h3 className="font-display text-lg font-semibold text-[#18181B] dark:text-[#F4F4F5]">
                      {preset.name}
                    </h3>
                    <span className="font-mono tabular-nums text-xs text-[#2563EB] dark:text-[#60A5FA] font-medium">
                      {mult.toFixed(1)}×
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-[#71717A] dark:text-[#A1A1AA]">
                    {preset.clues} clues · Par {formatDuration(par)}
                  </p>
                  <p className="mt-3 text-sm text-[#52525B] dark:text-[#A1A1AA] leading-relaxed">
                    {preset.description}
                  </p>
                </div>

                <div className="mt-5 pt-3 border-t border-[#ECECE8] dark:border-[#262932]">
                  {best ? (
                    <div className="mb-3 flex items-center justify-between text-xs text-[#71717A] dark:text-[#A1A1AA]">
                      <span>Best: <strong className="font-mono tabular-nums text-[#18181B] dark:text-[#F4F4F5]">{best.bestScore.toLocaleString()}</strong></span>
                      <span className="font-mono tabular-nums">{formatDuration(best.bestTime)}</span>
                    </div>
                  ) : (
                    <p className="mb-3 text-xs text-[#71717A] dark:text-[#8E8E98]">
                      No solves recorded yet
                    </p>
                  )}
                  <button
                    type="button"
                    onClick={() => onStartDifficulty(preset)}
                    className="w-full min-h-[44px] inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl bg-[#18181B] text-white dark:bg-[#F4F4F5] dark:text-[#111215] text-sm font-medium hover:opacity-90 active:scale-[0.98] transition whitespace-nowrap"
                  >
                    <Play className="w-3.5 h-3.5 fill-current" />
                    Start {preset.name}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Custom Difficulty Builder + Saved Custom Presets */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Builder Form */}
        <form
          onSubmit={handleSaveAndPlay}
          className="lg:col-span-7 p-6 rounded-2xl bg-white dark:bg-[#181A1F] border border-[#E4E4E0] dark:border-[#2A2D36] space-y-6"
        >
          <div>
            <h2 className="font-display text-lg font-semibold text-[#18181B] dark:text-[#F4F4F5]">
              Create Custom Difficulty
            </h2>
            <p className="mt-1 text-sm text-[#52525B] dark:text-[#A1A1AA]">
              Dial in exact starting clues and layout symmetry. Scoring multiplier and par time adapt automatically.
            </p>
          </div>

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
              <div className="mt-2 grid grid-cols-2 gap-2 p-1 rounded-xl bg-[#F6F6F4] dark:bg-[#111215] border border-[#E4E4E0] dark:border-[#2A2D36]">
                <button
                  type="button"
                  onClick={() => setSymmetry('rotational')}
                  className={`min-h-[40px] px-3 py-1.5 rounded-lg text-xs font-medium transition whitespace-nowrap ${
                    symmetry === 'rotational'
                      ? 'bg-white dark:bg-[#22252E] text-[#18181B] dark:text-[#F4F4F5] shadow-xs'
                      : 'text-[#52525B] dark:text-[#A1A1AA] hover:text-[#18181B] dark:hover:text-[#F4F4F5]'
                  }`}
                >
                  Classic 180° Symmetric
                </button>
                <button
                  type="button"
                  onClick={() => setSymmetry('free')}
                  className={`min-h-[40px] px-3 py-1.5 rounded-lg text-xs font-medium transition whitespace-nowrap ${
                    symmetry === 'free'
                      ? 'bg-white dark:bg-[#22252E] text-[#18181B] dark:text-[#F4F4F5] shadow-xs'
                      : 'text-[#52525B] dark:text-[#A1A1AA] hover:text-[#18181B] dark:hover:text-[#F4F4F5]'
                  }`}
                >
                  Free Asymmetric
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

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="submit"
              className="flex-1 min-h-[48px] inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#2563EB] text-white dark:bg-[#3B82F6] text-sm font-medium hover:opacity-95 active:scale-[0.98] transition whitespace-nowrap"
            >
              <Plus className="w-4 h-4" />
              Save &amp; Start Puzzle
            </button>
            <button
              type="button"
              onClick={handlePlayOnce}
              className="min-h-[48px] px-5 py-2.5 rounded-xl border border-[#E4E4E0] dark:border-[#2A2D36] text-sm font-medium text-[#18181B] dark:text-[#F4F4F5] hover:bg-[#F6F6F4] dark:hover:bg-[#22252E] transition whitespace-nowrap"
            >
              Play Once
            </button>
          </div>
        </form>

        {/* Saved Custom Presets */}
        <div className="lg:col-span-5 space-y-4">
          <div className="flex items-baseline justify-between">
            <h2 className="font-display text-lg font-semibold text-[#18181B] dark:text-[#F4F4F5]">
              Saved Custom Levels
            </h2>
            <span className="font-mono tabular-nums text-xs text-[#71717A] dark:text-[#8E8E98]">
              {customDifficulties.length} saved
            </span>
          </div>

          {customDifficulties.length === 0 ? (
            <div className="p-6 rounded-2xl border border-dashed border-[#D4D4CE] dark:border-[#2E323D] text-sm text-[#71717A] dark:text-[#A1A1AA]">
              No saved custom levels yet. Use the builder to save your favorite clue counts for quick one-tap starts.
            </div>
          ) : (
            <div className="divide-y divide-[#E4E4E0] dark:divide-[#262932] rounded-2xl bg-white dark:bg-[#181A1F] border border-[#E4E4E0] dark:border-[#2A2D36] overflow-hidden">
              {customDifficulties.map((preset) => {
                const mult = getDifficultyMultiplier(preset.clues);
                const par = getParTimeSeconds(preset.clues);
                return (
                  <div
                    key={preset.id}
                    className="p-4 flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <p className="font-medium text-sm text-[#18181B] dark:text-[#F4F4F5] truncate">
                        {preset.name}
                      </p>
                      <p className="mt-0.5 text-xs text-[#71717A] dark:text-[#A1A1AA] font-mono tabular-nums">
                        {preset.clues} clues · {mult.toFixed(1)}× · Par {formatDuration(par)}
                      </p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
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
          )}
        </div>
      </section>
    </div>
  );
};
