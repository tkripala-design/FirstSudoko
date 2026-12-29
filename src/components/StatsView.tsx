import React, { useState } from 'react';
import { Trash2 } from 'lucide-react';
import { formatDuration } from '../lib/scoring';
import { BUILT_IN_DIFFICULTIES } from '../lib/sudoku';
import type { CompletedGameRecord } from '../types/sudoku';

interface StatsViewProps {
  history: CompletedGameRecord[];
  onClearHistory: () => void;
}

export const StatsView: React.FC<StatsViewProps> = ({ history, onClearHistory }) => {
  const [confirmClear, setConfirmClear] = useState(false);

  const totalGames = history.length;
  const wins = history.filter((g) => g.won);
  const winRate = totalGames > 0 ? Math.round((wins.length / totalGames) * 100) : 0;
  const bestScore = wins.length > 0 ? Math.max(...wins.map((g) => g.score)) : 0;
  const bestTime = wins.length > 0 ? Math.min(...wins.map((g) => g.elapsedSeconds)) : null;

  // Current consecutive win streak from most recent game
  let streak = 0;
  for (const record of history) {
    if (record.won) streak++;
    else break;
  }

  // Per-difficulty summary rows (standard + any custom difficulties in history)
  const diffMap = new Map<string, { name: string; records: CompletedGameRecord[] }>();
  for (const preset of BUILT_IN_DIFFICULTIES) {
    diffMap.set(preset.id, { name: preset.name, records: [] });
  }
  for (const rec of history) {
    const existing = diffMap.get(rec.difficultyId);
    if (existing) {
      existing.records.push(rec);
    } else {
      diffMap.set(rec.difficultyId, { name: rec.difficultyName, records: [rec] });
    }
  }
  const difficultySummaries = Array.from(diffMap.entries()).map(([id, entry]) => {
    const wonList = entry.records.filter((r) => r.won);
    const avgTime =
      wonList.length > 0
        ? Math.round(wonList.reduce((acc, r) => acc + r.elapsedSeconds, 0) / wonList.length)
        : null;
    const topScore = wonList.length > 0 ? Math.max(...wonList.map((r) => r.score)) : null;
    const fastest = wonList.length > 0 ? Math.min(...wonList.map((r) => r.elapsedSeconds)) : null;
    return {
      id,
      name: entry.name,
      played: entry.records.length,
      won: wonList.length,
      avgTime,
      fastest,
      topScore,
    };
  });

  function formatDateShort(ts: number): string {
    return new Date(ts).toLocaleDateString(undefined, {
      month: 'short',
      day: 'numeric',
    });
  }

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-10">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#18181B] dark:text-[#F4F4F5]">
            Statistics &amp; Scores
          </h1>
          <p className="mt-1.5 text-sm text-[#52525B] dark:text-[#A1A1AA]">
            Saved locally on this device. Your fastest times and high scores stay available offline.
          </p>
        </div>

        {history.length > 0 && (
          <div>
            {confirmClear ? (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    onClearHistory();
                    setConfirmClear(false);
                  }}
                  className="min-h-[44px] px-3.5 py-2 rounded-xl bg-[#DC2626] text-white text-xs font-medium hover:opacity-90 transition whitespace-nowrap"
                >
                  Confirm Reset
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmClear(false)}
                  className="min-h-[44px] px-3.5 py-2 rounded-xl border border-[#E4E4E0] dark:border-[#2A2D36] text-xs font-medium text-[#52525B] dark:text-[#A1A1AA] hover:text-[#18181B] dark:hover:text-[#F4F4F5] transition whitespace-nowrap"
                >
                  Cancel
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmClear(true)}
                className="min-h-[44px] inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-medium text-[#71717A] hover:text-[#DC2626] dark:text-[#A1A1AA] dark:hover:text-[#F87171] transition whitespace-nowrap"
              >
                <Trash2 className="w-3.5 h-3.5" />
                Reset Stats
              </button>
            )}
          </div>
        )}
      </div>

      {/* KPI Summary Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-5 rounded-2xl bg-white dark:bg-[#181A1F] border border-[#E4E4E0] dark:border-[#2A2D36]">
          <p className="text-xs text-[#71717A] dark:text-[#A1A1AA]">Puzzles Solved</p>
          <p className="mt-1.5 font-mono tabular-nums text-2xl font-semibold text-[#18181B] dark:text-[#F4F4F5]">
            {wins.length}
          </p>
          <p className="mt-1 text-xs text-[#71717A] dark:text-[#8E8E98]">
            {winRate}% win rate · {totalGames} played
          </p>
        </div>

        <div className="p-5 rounded-2xl bg-white dark:bg-[#181A1F] border border-[#E4E4E0] dark:border-[#2A2D36]">
          <p className="text-xs text-[#71717A] dark:text-[#A1A1AA]">High Score</p>
          <p className="mt-1.5 font-mono tabular-nums text-2xl font-semibold text-[#2563EB] dark:text-[#60A5FA]">
            {bestScore > 0 ? bestScore.toLocaleString() : '—'}
          </p>
          <p className="mt-1 text-xs text-[#71717A] dark:text-[#8E8E98]">
            All-time personal best
          </p>
        </div>

        <div className="p-5 rounded-2xl bg-white dark:bg-[#181A1F] border border-[#E4E4E0] dark:border-[#2A2D36]">
          <p className="text-xs text-[#71717A] dark:text-[#A1A1AA]">Fastest Solve</p>
          <p className="mt-1.5 font-mono tabular-nums text-2xl font-semibold text-[#18181B] dark:text-[#F4F4F5]">
            {bestTime !== null ? formatDuration(bestTime) : '—'}
          </p>
          <p className="mt-1 text-xs text-[#71717A] dark:text-[#8E8E98]">
            Best completion clock
          </p>
        </div>

        <div className="p-5 rounded-2xl bg-white dark:bg-[#181A1F] border border-[#E4E4E0] dark:border-[#2A2D36]">
          <p className="text-xs text-[#71717A] dark:text-[#A1A1AA]">Win Streak</p>
          <p className="mt-1.5 font-mono tabular-nums text-2xl font-semibold text-[#18181B] dark:text-[#F4F4F5]">
            {streak}
          </p>
          <p className="mt-1 text-xs text-[#71717A] dark:text-[#8E8E98]">
            Consecutive solves
          </p>
        </div>
      </div>

      {/* Breakdown by Difficulty */}
      <section aria-labelledby="diff-breakdown-heading">
        <h2
          id="diff-breakdown-heading"
          className="font-display text-base font-semibold text-[#18181B] dark:text-[#F4F4F5]"
        >
          Records by Difficulty
        </h2>
        <div className="mt-3 overflow-x-auto rounded-2xl bg-white dark:bg-[#181A1F] border border-[#E4E4E0] dark:border-[#2A2D36]">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-[#ECECE8] dark:border-[#262932] text-xs text-[#71717A] dark:text-[#8E8E98]">
                <th className="py-3.5 px-4 font-medium">Difficulty</th>
                <th className="py-3.5 px-4 font-medium text-right">Solved</th>
                <th className="py-3.5 px-4 font-medium text-right">Best Score</th>
                <th className="py-3.5 px-4 font-medium text-right">Fastest</th>
                <th className="py-3.5 px-4 font-medium text-right">Avg Time</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#ECECE8] dark:divide-[#262932]">
              {difficultySummaries.map((row) => (
                <tr key={row.id}>
                  <td className="py-3.5 px-4 font-medium text-[#18181B] dark:text-[#F4F4F5]">
                    {row.name}
                  </td>
                  <td className="py-3.5 px-4 text-right font-mono tabular-nums text-[#52525B] dark:text-[#A1A1AA]">
                    {row.won} / {row.played}
                  </td>
                  <td className="py-3.5 px-4 text-right font-mono tabular-nums font-medium text-[#18181B] dark:text-[#F4F4F5]">
                    {row.topScore !== null ? row.topScore.toLocaleString() : '—'}
                  </td>
                  <td className="py-3.5 px-4 text-right font-mono tabular-nums text-[#52525B] dark:text-[#A1A1AA]">
                    {row.fastest !== null ? formatDuration(row.fastest) : '—'}
                  </td>
                  <td className="py-3.5 px-4 text-right font-mono tabular-nums text-[#52525B] dark:text-[#A1A1AA]">
                    {row.avgTime !== null ? formatDuration(row.avgTime) : '—'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Recent Games */}
      <section aria-labelledby="recent-games-heading">
        <h2
          id="recent-games-heading"
          className="font-display text-base font-semibold text-[#18181B] dark:text-[#F4F4F5]"
        >
          Recent Games
        </h2>
        {history.length === 0 ? (
          <div className="mt-3 p-8 rounded-2xl border border-dashed border-[#D4D4CE] dark:border-[#2E323D] text-center text-sm text-[#71717A] dark:text-[#A1A1AA]">
            Complete your first Sudoku puzzle to start tracking solve speeds and scores.
          </div>
        ) : (
          <div className="mt-3 divide-y divide-[#ECECE8] dark:divide-[#262932] rounded-2xl bg-white dark:bg-[#181A1F] border border-[#E4E4E0] dark:border-[#2A2D36] overflow-hidden">
            {history.slice(0, 20).map((item) => (
              <div
                key={item.id}
                className="px-4 py-3.5 flex items-center justify-between gap-4"
              >
                <div className="min-w-0">
                  <p className="text-sm font-medium text-[#18181B] dark:text-[#F4F4F5] truncate">
                    {item.difficultyName}
                  </p>
                  <p className="mt-0.5 text-xs text-[#71717A] dark:text-[#A1A1AA]">
                    {formatDateShort(item.completedAt)} · {item.clues} clues · {item.mistakes}/3 mistakes ·{' '}
                    <span className={item.won ? 'text-[#18181B] dark:text-[#E4E4E7]' : 'text-[#DC2626] dark:text-[#F87171]'}>
                      {item.won ? 'Solved' : 'Mistake Limit'}
                    </span>
                  </p>
                </div>
                <div className="text-right shrink-0">
                  <p className="font-mono tabular-nums text-sm font-semibold text-[#18181B] dark:text-[#F4F4F5]">
                    {item.won ? `${item.score.toLocaleString()} pts` : '0 pts'}
                  </p>
                  <p className="mt-0.5 font-mono tabular-nums text-xs text-[#71717A] dark:text-[#8E8E98]">
                    {formatDuration(item.elapsedSeconds)}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};
