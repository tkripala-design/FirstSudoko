import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  BarChart2,
  Moon,
  Pause,
  Play,
  Plus,
  SlidersHorizontal,
  Sun,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { DifficultyManager } from './components/DifficultyManager';
import { GameOverModal, VictoryModal } from './components/GameModals';
import { InstallView } from './components/InstallView';
import { NumberPad } from './components/NumberPad';
import { OverlayModal } from './components/OverlayModal';
import { OfflineIndicator, PWAInstallButton } from './components/PWAInstallButton';
import { StatsView } from './components/StatsView';
import { SudokuBoard } from './components/SudokuBoard';
import {
  calculateFinalScore,
  formatDuration,
  getCellPlacementPoints,
  getDifficultyMultiplier,
  getParTimeSeconds,
} from './lib/scoring';
import {
  playEraseSound,
  playMistakeSound,
  playNoteSound,
  playPlaceSound,
  playWinSound,
} from './lib/sound';
import {
  loadActiveGame,
  loadCustomDifficulties,
  loadHistory,
  loadPreferences,
  saveActiveGame,
  saveCustomDifficulties,
  saveHistory,
  savePreferences,
} from './lib/storage';
import {
  BUILT_IN_DIFFICULTIES,
  MAX_MISTAKES,
  generatePuzzle,
  getLegalCandidates,
  getPeers,
  getRemainingDigitCounts,
  isBoardComplete,
  pickHintCell,
} from './lib/sudoku';
import type {
  ActiveGameState,
  CompletedGameRecord,
  DifficultyPreset,
  UserPreferences,
} from './types/sudoku';

type ActiveOverlay = null | 'levels' | 'stats' | 'install';

function createFreshGame(preset: DifficultyPreset): ActiveGameState {
  const { givens, solution, actualClues } = generatePuzzle(preset.clues, preset.symmetry);
  return {
    id: `game-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    difficulty: preset,
    actualClues,
    givens,
    solution,
    values: [...givens],
    notes: Array.from({ length: 81 }, () => []),
    mistakes: 0,
    maxMistakes: MAX_MISTAKES,
    hintsUsed: 0,
    elapsedSeconds: 0,
    phase: 'PLAYING',
    liveScore: 0,
    scoredCells: [],
    history: [],
    startedAt: Date.now(),
  };
}

export default function App() {
  const [activeOverlay, setActiveOverlay] = useState<ActiveOverlay>(null);
  const [preferences, setPreferences] = useState<UserPreferences>(() => loadPreferences());
  const [customDifficulties, setCustomDifficulties] = useState<DifficultyPreset[]>(() =>
    loadCustomDifficulties()
  );
  const [history, setHistory] = useState<CompletedGameRecord[]>(() => loadHistory());
  const [game, setGame] = useState<ActiveGameState>(() => {
    const saved = loadActiveGame();
    if (saved) return saved;
    return createFreshGame(BUILT_IN_DIFFICULTIES[1]); // Default to Medium
  });

  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const [notesMode, setNotesMode] = useState(false);
  const [lastErrorIndex, setLastErrorIndex] = useState<number | null>(null);
  const [lastPlacedIndex, setLastPlacedIndex] = useState<number | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [showVictoryModal, setShowVictoryModal] = useState(false);
  const [isNewBestWin, setIsNewBestWin] = useState(false);

  const messageTimerRef = useRef<number | null>(null);
  const shakeTimerRef = useRef<number | null>(null);

  const allDifficulties = useMemo(
    () => [...BUILT_IN_DIFFICULTIES, ...customDifficulties],
    [customDifficulties]
  );

  // Sync dark mode class on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (preferences.theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    savePreferences(preferences);
  }, [preferences]);

  // Persist active game whenever it updates
  useEffect(() => {
    saveActiveGame(game);
  }, [game]);

  // Persist custom difficulties & history
  useEffect(() => {
    saveCustomDifficulties(customDifficulties);
  }, [customDifficulties]);

  useEffect(() => {
    saveHistory(history);
  }, [history]);

  // Clean up transient timers on unmount
  useEffect(() => {
    return () => {
      if (messageTimerRef.current) window.clearTimeout(messageTimerRef.current);
      if (shakeTimerRef.current) window.clearTimeout(shakeTimerRef.current);
    };
  }, []);

  // Solving timer: ticks only while no overlay is open, phase === PLAYING, and tab is visible
  useEffect(() => {
    if (activeOverlay !== null || game.phase !== 'PLAYING') return;

    const interval = window.setInterval(() => {
      if (!document.hidden) {
        setGame((prev) =>
          prev.phase === 'PLAYING'
            ? { ...prev, elapsedSeconds: prev.elapsedSeconds + 1 }
            : prev
        );
      }
    }, 1000);

    return () => window.clearInterval(interval);
  }, [activeOverlay, game.phase]);

  // Auto-pause when the browser tab or app goes to background during active play
  useEffect(() => {
    const onVisibility = () => {
      if (document.hidden && game.phase === 'PLAYING') {
        setGame((prev) => (prev.phase === 'PLAYING' ? { ...prev, phase: 'PAUSED' } : prev));
      }
    };
    document.addEventListener('visibilitychange', onVisibility);
    return () => document.removeEventListener('visibilitychange', onVisibility);
  }, [game.phase]);

  const flashMessage = useCallback((msg: string) => {
    setStatusMessage(msg);
    if (messageTimerRef.current) window.clearTimeout(messageTimerRef.current);
    messageTimerRef.current = window.setTimeout(() => {
      setStatusMessage(null);
    }, 3600);
  }, []);

  const triggerErrorShake = useCallback((idx: number) => {
    setLastErrorIndex(idx);
    if (shakeTimerRef.current) window.clearTimeout(shakeTimerRef.current);
    shakeTimerRef.current = window.setTimeout(() => {
      setLastErrorIndex(null);
    }, 300);
  }, []);

  const recordCompletedGame = useCallback(
    (finalGame: ActiveGameState, won: boolean, finalScore: number) => {
      const prevBest = history
        .filter((h) => h.difficultyId === finalGame.difficulty.id && h.won)
        .reduce((max, h) => Math.max(max, h.score), 0);

      setIsNewBestWin(won && finalScore > prevBest);

      const record: CompletedGameRecord = {
        id: finalGame.id,
        difficultyId: finalGame.difficulty.id,
        difficultyName: finalGame.difficulty.name,
        clues: finalGame.actualClues,
        won,
        elapsedSeconds: finalGame.elapsedSeconds,
        mistakes: finalGame.mistakes,
        hintsUsed: finalGame.hintsUsed,
        score: won ? finalScore : 0,
        completedAt: Date.now(),
      };
      setHistory((prev) => [record, ...prev]);
    },
    [history]
  );

  const startNewPuzzle = useCallback((preset: DifficultyPreset) => {
    const fresh = createFreshGame(preset);
    setGame(fresh);
    setSelectedIndex(null);
    setNotesMode(false);
    setLastErrorIndex(null);
    setLastPlacedIndex(null);
    setStatusMessage(null);
    setShowVictoryModal(false);
    setActiveOverlay(null);
  }, []);

  const retrySameBoard = useCallback(() => {
    setGame((prev) => ({
      ...prev,
      id: `game-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      values: [...prev.givens],
      notes: Array.from({ length: 81 }, () => []),
      mistakes: 0,
      hintsUsed: 0,
      elapsedSeconds: 0,
      phase: 'PLAYING',
      liveScore: 0,
      scoredCells: [],
      history: [],
      startedAt: Date.now(),
    }));
    setSelectedIndex(null);
    setNotesMode(false);
    setShowVictoryModal(false);
    setStatusMessage(null);
  }, []);

  const handleDigitInput = useCallback(
    (digit: number) => {
      if (game.phase !== 'PLAYING' || selectedIndex === null) return;
      if (game.givens[selectedIndex] !== 0) return;

      if (notesMode) {
        if (
          game.values[selectedIndex] !== 0 &&
          game.values[selectedIndex] === game.solution[selectedIndex]
        ) {
          return;
        }
        const prevValues = [...game.values];
        const prevNotes = game.notes.map((n) => [...n]);
        const nextValues = [...game.values];
        const nextNotes = game.notes.map((n) => [...n]);

        if (nextValues[selectedIndex] !== 0) {
          nextValues[selectedIndex] = 0;
        }

        const cellNotes = nextNotes[selectedIndex];
        if (cellNotes.includes(digit)) {
          nextNotes[selectedIndex] = cellNotes.filter((d) => d !== digit);
        } else {
          nextNotes[selectedIndex] = [...cellNotes, digit].sort((a, b) => a - b);
        }

        playNoteSound(preferences.soundEnabled);
        setGame((prev) => ({
          ...prev,
          values: nextValues,
          notes: nextNotes,
          history: [
            ...prev.history.slice(-49),
            {
              values: prevValues,
              notes: prevNotes,
              mistakes: prev.mistakes,
              liveScore: prev.liveScore,
              scoredCells: [...prev.scoredCells],
            },
          ],
        }));
        return;
      }

      if (game.values[selectedIndex] === digit) return;

      const prevValues = [...game.values];
      const prevNotes = game.notes.map((n) => [...n]);
      const nextValues = [...game.values];
      const nextNotes = game.notes.map((n) => [...n]);
      nextValues[selectedIndex] = digit;
      nextNotes[selectedIndex] = [];

      const isCorrect = digit === game.solution[selectedIndex];

      if (isCorrect) {
        if (preferences.autoClearNotes) {
          for (const peer of getPeers(selectedIndex)) {
            if (nextNotes[peer].includes(digit)) {
              nextNotes[peer] = nextNotes[peer].filter((d) => d !== digit);
            }
          }
        }

        const alreadyScored = game.scoredCells.includes(selectedIndex);
        const addedPts = alreadyScored
          ? 0
          : getCellPlacementPoints(game.actualClues, game.elapsedSeconds);
        const nextScoredCells = alreadyScored
          ? game.scoredCells
          : [...game.scoredCells, selectedIndex];
        const nextLiveScore = game.liveScore + addedPts;

        const solved = isBoardComplete(nextValues, game.solution);
        const nextGame: ActiveGameState = {
          ...game,
          values: nextValues,
          notes: nextNotes,
          liveScore: nextLiveScore,
          scoredCells: nextScoredCells,
          phase: solved ? 'WON' : 'PLAYING',
          history: [
            ...game.history.slice(-49),
            {
              values: prevValues,
              notes: prevNotes,
              mistakes: game.mistakes,
              liveScore: game.liveScore,
              scoredCells: [...game.scoredCells],
            },
          ],
        };

        setLastPlacedIndex(selectedIndex);
        setGame(nextGame);

        if (solved) {
          playWinSound(preferences.soundEnabled);
          const breakdown = calculateFinalScore({
            clues: nextGame.actualClues,
            elapsedSeconds: nextGame.elapsedSeconds,
            mistakes: nextGame.mistakes,
            hintsUsed: nextGame.hintsUsed,
          });
          recordCompletedGame(nextGame, true, breakdown.totalScore);
          setShowVictoryModal(true);
        } else {
          playPlaceSound(preferences.soundEnabled);
        }
      } else {
        const nextMistakes = game.mistakes + 1;
        const isLost = nextMistakes >= game.maxMistakes;
        const nextGame: ActiveGameState = {
          ...game,
          values: nextValues,
          notes: nextNotes,
          mistakes: nextMistakes,
          phase: isLost ? 'GAME_OVER' : 'PLAYING',
          history: [
            ...game.history.slice(-49),
            {
              values: prevValues,
              notes: prevNotes,
              mistakes: game.mistakes,
              liveScore: game.liveScore,
              scoredCells: [...game.scoredCells],
            },
          ],
        };

        playMistakeSound(preferences.soundEnabled);
        triggerErrorShake(selectedIndex);
        setGame(nextGame);

        if (isLost) {
          recordCompletedGame(nextGame, false, 0);
        } else {
          const remaining = game.maxMistakes - nextMistakes;
          flashMessage(
            `Incorrect digit · ${remaining} ${remaining === 1 ? 'mistake' : 'mistakes'} remaining`
          );
        }
      }
    },
    [
      game,
      selectedIndex,
      notesMode,
      preferences.soundEnabled,
      preferences.autoClearNotes,
      recordCompletedGame,
      triggerErrorShake,
      flashMessage,
    ]
  );

  const handleErase = useCallback(() => {
    if (game.phase !== 'PLAYING' || selectedIndex === null) return;
    if (game.givens[selectedIndex] !== 0) return;
    if (game.values[selectedIndex] === 0 && game.notes[selectedIndex].length === 0) return;

    const prevValues = [...game.values];
    const prevNotes = game.notes.map((n) => [...n]);
    const nextValues = [...game.values];
    const nextNotes = game.notes.map((n) => [...n]);
    nextValues[selectedIndex] = 0;
    nextNotes[selectedIndex] = [];

    playEraseSound(preferences.soundEnabled);
    setGame((prev) => ({
      ...prev,
      values: nextValues,
      notes: nextNotes,
      history: [
        ...prev.history.slice(-49),
        {
          values: prevValues,
          notes: prevNotes,
          mistakes: prev.mistakes,
          liveScore: prev.liveScore,
          scoredCells: [...prev.scoredCells],
        },
      ],
    }));
  }, [game, selectedIndex, preferences.soundEnabled]);

  const handleUndo = useCallback(() => {
    if (game.phase !== 'PLAYING' || game.history.length === 0) return;
    const last = game.history[game.history.length - 1];
    playEraseSound(preferences.soundEnabled);
    setGame((prev) => ({
      ...prev,
      values: last.values,
      notes: last.notes,
      liveScore: last.liveScore,
      scoredCells: last.scoredCells,
      history: prev.history.slice(0, -1),
    }));
  }, [game.phase, game.history, preferences.soundEnabled]);

  const handleHint = useCallback(() => {
    if (game.phase !== 'PLAYING') return;
    const hint = pickHintCell(game.values, game.solution, selectedIndex);
    if (!hint) return;

    const prevValues = [...game.values];
    const prevNotes = game.notes.map((n) => [...n]);
    const nextValues = [...game.values];
    const nextNotes = game.notes.map((n) => [...n]);

    nextValues[hint.index] = hint.value;
    nextNotes[hint.index] = [];
    if (preferences.autoClearNotes) {
      for (const peer of getPeers(hint.index)) {
        if (nextNotes[peer].includes(hint.value)) {
          nextNotes[peer] = nextNotes[peer].filter((d) => d !== hint.value);
        }
      }
    }

    const solved = isBoardComplete(nextValues, game.solution);
    const nextGame: ActiveGameState = {
      ...game,
      values: nextValues,
      notes: nextNotes,
      hintsUsed: game.hintsUsed + 1,
      phase: solved ? 'WON' : 'PLAYING',
      history: [
        ...game.history.slice(-49),
        {
          values: prevValues,
          notes: prevNotes,
          mistakes: game.mistakes,
          liveScore: game.liveScore,
          scoredCells: [...game.scoredCells],
        },
      ],
    };

    setSelectedIndex(hint.index);
    setLastPlacedIndex(hint.index);
    setGame(nextGame);
    flashMessage(hint.reason);

    if (solved) {
      playWinSound(preferences.soundEnabled);
      const breakdown = calculateFinalScore({
        clues: nextGame.actualClues,
        elapsedSeconds: nextGame.elapsedSeconds,
        mistakes: nextGame.mistakes,
        hintsUsed: nextGame.hintsUsed,
      });
      recordCompletedGame(nextGame, true, breakdown.totalScore);
      setShowVictoryModal(true);
    } else {
      playPlaceSound(preferences.soundEnabled);
    }
  }, [
    game,
    selectedIndex,
    preferences.autoClearNotes,
    preferences.soundEnabled,
    flashMessage,
    recordCompletedGame,
  ]);

  const handleAutoFillCellNotes = useCallback(() => {
    if (game.phase !== 'PLAYING') return;
    if (selectedIndex === null) {
      flashMessage('Select an empty cell first to fill its legal candidates.');
      return;
    }
    if (game.values[selectedIndex] !== 0) return;

    const candidates = getLegalCandidates(game.values, selectedIndex);
    const prevValues = [...game.values];
    const prevNotes = game.notes.map((n) => [...n]);
    const nextNotes = game.notes.map((n) => [...n]);
    nextNotes[selectedIndex] = candidates;

    playNoteSound(preferences.soundEnabled);
    setGame((prev) => ({
      ...prev,
      notes: nextNotes,
      history: [
        ...prev.history.slice(-49),
        {
          values: prevValues,
          notes: prevNotes,
          mistakes: prev.mistakes,
          liveScore: prev.liveScore,
          scoredCells: [...prev.scoredCells],
        },
      ],
    }));
  }, [game, selectedIndex, preferences.soundEnabled, flashMessage]);

  // Keyboard shortcuts when no overlay is open
  useEffect(() => {
    if (activeOverlay !== null) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement ||
        e.target instanceof HTMLSelectElement
      ) {
        return;
      }

      if (e.key === 'p' || e.key === 'P') {
        if (game.phase === 'PLAYING' || game.phase === 'PAUSED') {
          e.preventDefault();
          setGame((prev) => ({
            ...prev,
            phase: prev.phase === 'PLAYING' ? 'PAUSED' : 'PLAYING',
          }));
        }
        return;
      }

      if (game.phase !== 'PLAYING') return;

      if (e.key >= '1' && e.key <= '9') {
        e.preventDefault();
        handleDigitInput(Number(e.key));
        return;
      }

      if (e.key === 'Backspace' || e.key === 'Delete' || e.key === '0') {
        e.preventDefault();
        handleErase();
        return;
      }

      if (e.key === 'n' || e.key === 'N') {
        e.preventDefault();
        setNotesMode((prev) => !prev);
        return;
      }

      if ((e.key === 'z' || e.key === 'Z') && (e.metaKey || e.ctrlKey || !e.shiftKey)) {
        e.preventDefault();
        handleUndo();
        return;
      }

      if (e.key === 'h' || e.key === 'H') {
        e.preventDefault();
        handleHint();
        return;
      }

      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.key)) {
        e.preventDefault();
        setSelectedIndex((curr) => {
          if (curr === null) return 40;
          const r = Math.floor(curr / 9);
          const c = curr % 9;
          if (e.key === 'ArrowUp') return ((r + 8) % 9) * 9 + c;
          if (e.key === 'ArrowDown') return ((r + 1) % 9) * 9 + c;
          if (e.key === 'ArrowLeft') return r * 9 + ((c + 8) % 9);
          return r * 9 + ((c + 1) % 9);
        });
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activeOverlay, game.phase, handleDigitInput, handleErase, handleUndo, handleHint]);

  const remainingCounts = useMemo(
    () => getRemainingDigitCounts(game.values, game.solution),
    [game.values, game.solution]
  );

  const liveBreakdown = useMemo(
    () =>
      calculateFinalScore({
        clues: game.actualClues,
        elapsedSeconds: game.elapsedSeconds,
        mistakes: game.mistakes,
        hintsUsed: game.hintsUsed,
      }),
    [game.actualClues, game.elapsedSeconds, game.mistakes, game.hintsUsed]
  );

  const solvedCellsCount = useMemo(() => {
    let count = 0;
    for (let i = 0; i < 81; i++) {
      if (game.givens[i] === 0 && game.values[i] === game.solution[i]) count++;
    }
    return count;
  }, [game.givens, game.values, game.solution]);

  const totalEmptyCells = 81 - game.actualClues;

  const updatePreferences = useCallback((patch: Partial<UserPreferences>) => {
    setPreferences((prev) => ({ ...prev, ...patch }));
  }, []);

  return (
    <div className="min-h-dvh flex flex-col bg-[#F6F6F4] dark:bg-[#111215] text-[#18181B] dark:text-[#F4F4F5]">
      {/* Desktop-Only Top Bar — Hidden on phones so nothing collides with camera cutout or status bar */}
      <header className="hidden lg:block sticky top-0 z-30 h-16 bg-[#F6F6F4]/90 dark:bg-[#111215]/90 backdrop-blur-md border-b border-[#E4E4E0] dark:border-[#242730]">
        <div className="max-w-5xl mx-auto h-full px-6 flex items-center justify-between gap-8">
          <span className="font-display text-lg font-bold tracking-tight text-[#18181B] dark:text-[#F4F4F5] whitespace-nowrap shrink-0">
            Kanso Sudoku
          </span>

          <nav aria-label="Primary" className="flex items-center gap-7">
            <button
              type="button"
              onClick={() => setActiveOverlay(null)}
              className="py-1 text-sm font-medium text-[#18181B] dark:text-[#F4F4F5] whitespace-nowrap shrink-0"
            >
              Play
            </button>
            <button
              type="button"
              onClick={() => setActiveOverlay('levels')}
              className="py-1 text-sm font-medium text-[#71717A] dark:text-[#A1A1AA] hover:text-[#18181B] dark:hover:text-[#F4F4F5] whitespace-nowrap shrink-0 transition-colors"
            >
              Levels
            </button>
            <button
              type="button"
              onClick={() => setActiveOverlay('stats')}
              className="py-1 text-sm font-medium text-[#71717A] dark:text-[#A1A1AA] hover:text-[#18181B] dark:hover:text-[#F4F4F5] whitespace-nowrap shrink-0 transition-colors"
            >
              Stats
            </button>
            <button
              type="button"
              onClick={() => setActiveOverlay('install')}
              className="py-1 text-sm font-medium text-[#71717A] dark:text-[#A1A1AA] hover:text-[#18181B] dark:hover:text-[#F4F4F5] whitespace-nowrap shrink-0 transition-colors"
            >
              Phone App
            </button>
          </nav>

          <button
            type="button"
            onClick={() => setActiveOverlay('levels')}
            className="min-h-[40px] inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#18181B] text-white dark:bg-[#F4F4F5] dark:text-[#111215] text-xs font-medium hover:opacity-90 active:scale-[0.98] transition whitespace-nowrap shrink-0"
          >
            <Plus className="w-3.5 h-3.5" />
            New Game
          </button>
        </div>
      </header>

      {/* Main Play Workspace — Safe-area top/bottom padding keeps phone HUD well below camera/status bar */}
      <main className="flex-1 flex flex-col justify-center">
        <div className="w-full max-w-5xl mx-auto px-3 sm:px-6 pt-safe pb-safe lg:py-8">
          <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,520px)_340px] lg:justify-center gap-3.5 lg:gap-10 items-start">
            {/* Left / Primary Column: HUD + Board */}
            <div className="w-full max-w-[520px] mx-auto lg:max-w-none space-y-2.5 sm:space-y-3.5">
              {/* Clean Unboxed Telemetry Row */}
              <div className="flex items-center justify-between gap-2 px-0.5 text-xs sm:text-sm">
                <div className="flex items-center gap-1.5 min-w-0">
                  <button
                    type="button"
                    onClick={() => setActiveOverlay('levels')}
                    className="font-medium text-[#18181B] dark:text-[#F4F4F5] hover:text-[#2563EB] dark:hover:text-[#60A5FA] truncate transition"
                    title="Change difficulty"
                  >
                    {game.difficulty.name}
                  </button>
                  <span aria-hidden="true" className="text-[#A1A1AA]">·</span>
                  <span className="font-mono tabular-nums text-[#71717A] dark:text-[#A1A1AA] whitespace-nowrap">
                    {game.actualClues} clues
                  </span>
                </div>

                <div
                  className={`flex items-center gap-1.5 whitespace-nowrap ${
                    game.mistakes >= 2
                      ? 'text-[#DC2626] dark:text-[#F87171] font-medium'
                      : 'text-[#52525B] dark:text-[#A1A1AA]'
                  }`}
                >
                  <span>Mistakes</span>
                  <span className="font-mono tabular-nums font-semibold">
                    {game.mistakes}/{game.maxMistakes}
                  </span>
                </div>

                <div className="flex items-center gap-1 shrink-0">
                  <span className="font-mono tabular-nums font-medium text-[#18181B] dark:text-[#F4F4F5]">
                    {formatDuration(game.elapsedSeconds)}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      setGame((prev) => ({
                        ...prev,
                        phase:
                          prev.phase === 'PLAYING'
                            ? 'PAUSED'
                            : prev.phase === 'PAUSED'
                              ? 'PLAYING'
                              : prev.phase,
                      }))
                    }
                    disabled={game.phase === 'WON' || game.phase === 'GAME_OVER'}
                    aria-label={game.phase === 'PAUSED' ? 'Resume timer' : 'Pause timer'}
                    className="min-h-[36px] min-w-[36px] sm:min-h-[40px] sm:min-w-[40px] flex items-center justify-center rounded-lg text-[#52525B] dark:text-[#A1A1AA] hover:bg-[#ECECE8] dark:hover:bg-[#22252E] disabled:opacity-40 transition"
                  >
                    {game.phase === 'PAUSED' ? (
                      <Play className="w-4 h-4 fill-current" />
                    ) : (
                      <Pause className="w-4 h-4" />
                    )}
                  </button>
                </div>
              </div>

              {/* The 9x9 Sudoku Board — Single Focal Anchor */}
              <SudokuBoard
                givens={game.givens}
                values={game.values}
                solution={game.solution}
                notes={game.notes}
                selectedIndex={selectedIndex}
                lastErrorIndex={lastErrorIndex}
                lastPlacedIndex={lastPlacedIndex}
                phase={game.phase}
                notesMode={notesMode}
                highlightMatching={preferences.highlightMatching}
                onSelectCell={(idx) => setSelectedIndex(idx)}
                onResume={() =>
                  setGame((prev) =>
                    prev.phase === 'PAUSED' ? { ...prev, phase: 'PLAYING' } : prev
                  )
                }
              />

              {/* Subtle status / progress line below board */}
              <div className="flex items-center justify-between gap-3 px-0.5 text-xs text-[#71717A] dark:text-[#A1A1AA] min-h-[20px]">
                <span className="truncate">
                  {statusMessage
                    ? statusMessage
                    : game.phase === 'WON'
                      ? `Solved in ${formatDuration(game.elapsedSeconds)} · Final score ${liveBreakdown.totalScore.toLocaleString()}`
                      : `Progress ${solvedCellsCount} / ${totalEmptyCells} cells`}
                </span>
                <span className="font-mono tabular-nums whitespace-nowrap shrink-0">
                  Est. {liveBreakdown.totalScore.toLocaleString()} pts
                </span>
              </div>
            </div>

            {/* Right / Thumb-Zone Column: Controls + Unified Bottom Action Row */}
            <div className="w-full max-w-[520px] mx-auto lg:max-w-none space-y-3.5 lg:pt-9">
              {/* Desktop Quick Difficulty Switcher & Live Score Card */}
              <div className="hidden lg:block p-4 rounded-2xl bg-white dark:bg-[#181A1F] border border-[#E4E4E0] dark:border-[#2A2D36] space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs text-[#71717A] dark:text-[#8E8E98]">
                    Projected Score
                  </span>
                  <span className="font-mono tabular-nums text-xs text-[#71717A] dark:text-[#8E8E98]">
                    {getDifficultyMultiplier(game.actualClues).toFixed(1)}× · Par{' '}
                    {formatDuration(getParTimeSeconds(game.actualClues))}
                  </span>
                </div>
                <div className="flex items-baseline justify-between">
                  <span className="font-mono tabular-nums text-2xl font-semibold text-[#18181B] dark:text-[#F4F4F5]">
                    {liveBreakdown.totalScore.toLocaleString()}
                    <span className="ml-1 text-xs font-normal text-[#71717A] dark:text-[#8E8E98]">
                      pts
                    </span>
                  </span>
                  <span className="text-xs text-[#2563EB] dark:text-[#60A5FA] font-medium">
                    +{liveBreakdown.speedBonus.toLocaleString()} speed
                  </span>
                </div>

                <div className="pt-2 border-t border-[#ECECE8] dark:border-[#262932] flex items-center gap-2">
                  <label htmlFor="quick-diff" className="sr-only">
                    Select difficulty
                  </label>
                  <select
                    id="quick-diff"
                    value={game.difficulty.id}
                    onChange={(e) => {
                      const found = allDifficulties.find((d) => d.id === e.target.value);
                      if (found) startNewPuzzle(found);
                    }}
                    className="flex-1 min-h-[40px] px-3 py-1.5 rounded-xl bg-[#F6F6F4] dark:bg-[#111215] border border-[#DFDFD9] dark:border-[#2C303A] text-xs font-medium text-[#18181B] dark:text-[#F4F4F5] focus:outline-none focus:border-[#2563EB]"
                  >
                    {allDifficulties.map((d) => (
                      <option key={d.id} value={d.id}>
                        {d.name} ({d.clues} clues)
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    onClick={() => setActiveOverlay('levels')}
                    className="min-h-[40px] px-3 py-1.5 rounded-xl border border-[#DFDFD9] dark:border-[#2C303A] text-xs font-medium text-[#52525B] dark:text-[#A1A1AA] hover:text-[#18181B] dark:hover:text-[#F4F4F5] transition whitespace-nowrap"
                  >
                    Custom
                  </button>
                </div>
              </div>

              {/* Action Toolbar + 1-9 Keypad */}
              <NumberPad
                notesMode={notesMode}
                canUndo={game.history.length > 0}
                remainingCounts={remainingCounts}
                disabled={game.phase !== 'PLAYING'}
                onDigitPress={handleDigitInput}
                onUndo={handleUndo}
                onErase={handleErase}
                onToggleNotes={() => setNotesMode((prev) => !prev)}
                onHint={handleHint}
                onAutoFillNotes={handleAutoFillCellNotes}
              />

              {/* Unified Bottom Control Row: New Game (Level Picker) · Stats · App/Prefs · Theme · Sound */}
              <div className="pt-2.5 flex items-center justify-between gap-1.5 border-t border-[#E4E4E0] dark:border-[#242730]">
                <button
                  type="button"
                  onClick={() => setActiveOverlay('levels')}
                  className="min-h-[44px] inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#18181B] text-white dark:bg-[#F4F4F5] dark:text-[#111215] text-xs font-medium hover:opacity-90 active:scale-[0.98] transition whitespace-nowrap shrink-0"
                >
                  <Plus className="w-3.5 h-3.5" />
                  New Game
                </button>

                <div className="flex items-center gap-1">
                  {game.phase === 'WON' && !showVictoryModal && (
                    <button
                      type="button"
                      onClick={() => setShowVictoryModal(true)}
                      className="min-h-[44px] px-2.5 py-2 rounded-xl border border-[#E4E4E0] dark:border-[#2A2D36] text-xs font-medium text-[#2563EB] dark:text-[#60A5FA] whitespace-nowrap"
                    >
                      Score
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => setActiveOverlay('stats')}
                    aria-label="Open statistics and scores"
                    className="min-h-[44px] inline-flex items-center gap-1.5 px-2.5 py-2 rounded-xl text-xs font-medium text-[#52525B] dark:text-[#A1A1AA] hover:bg-[#ECECE8] dark:hover:bg-[#22252E] hover:text-[#18181B] dark:hover:text-[#F4F4F5] transition whitespace-nowrap"
                  >
                    <BarChart2 className="w-4 h-4 shrink-0" />
                    <span className="hidden min-[360px]:inline">Stats</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setActiveOverlay('install')}
                    aria-label="Open preferences and phone app options"
                    className="min-h-[44px] inline-flex items-center gap-1.5 px-2.5 py-2 rounded-xl text-xs font-medium text-[#52525B] dark:text-[#A1A1AA] hover:bg-[#ECECE8] dark:hover:bg-[#22252E] hover:text-[#18181B] dark:hover:text-[#F4F4F5] transition whitespace-nowrap"
                  >
                    <SlidersHorizontal className="w-4 h-4 shrink-0" />
                    <span className="hidden min-[390px]:inline">App</span>
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      updatePreferences({
                        theme: preferences.theme === 'dark' ? 'light' : 'dark',
                      })
                    }
                    aria-label="Toggle light or dark theme"
                    className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-[#52525B] dark:text-[#A1A1AA] hover:bg-[#ECECE8] dark:hover:bg-[#22252E] hover:text-[#18181B] dark:hover:text-[#F4F4F5] transition shrink-0"
                  >
                    {preferences.theme === 'dark' ? (
                      <Sun className="w-4 h-4" />
                    ) : (
                      <Moon className="w-4 h-4" />
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      updatePreferences({ soundEnabled: !preferences.soundEnabled })
                    }
                    aria-label={preferences.soundEnabled ? 'Mute sound' : 'Enable sound'}
                    className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-[#52525B] dark:text-[#A1A1AA] hover:bg-[#ECECE8] dark:hover:bg-[#22252E] hover:text-[#18181B] dark:hover:text-[#F4F4F5] transition shrink-0"
                  >
                    {preferences.soundEnabled ? (
                      <Volume2 className="w-4 h-4" />
                    ) : (
                      <VolumeX className="w-4 h-4" />
                    )}
                  </button>
                </div>
              </div>

              {/* Optional web PWA install button (hidden automatically when already installed/APK) */}
              <div className="flex justify-end empty:hidden">
                <PWAInstallButton />
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Overlays: New Game & Difficulty Picker, Stats, Preferences & Phone App */}
      {activeOverlay === 'levels' && (
        <OverlayModal
          title="New Game"
          subtitle="Pick a difficulty level or craft a custom board"
          onClose={() => setActiveOverlay(null)}
        >
          <DifficultyManager
            currentDifficultyId={game.difficulty.id}
            customDifficulties={customDifficulties}
            history={history}
            onStartDifficulty={startNewPuzzle}
            onSaveCustomDifficulty={(preset) =>
              setCustomDifficulties((prev) => [preset, ...prev])
            }
            onDeleteCustomDifficulty={(id) =>
              setCustomDifficulties((prev) => prev.filter((p) => p.id !== id))
            }
          />
        </OverlayModal>
      )}

      {activeOverlay === 'stats' && (
        <OverlayModal
          title="Statistics & Scores"
          subtitle="Saved locally on your device"
          onClose={() => setActiveOverlay(null)}
        >
          <StatsView history={history} onClearHistory={() => setHistory([])} />
        </OverlayModal>
      )}

      {activeOverlay === 'install' && (
        <OverlayModal
          title="App & Preferences"
          subtitle="Gameplay settings and offline installation"
          onClose={() => setActiveOverlay(null)}
        >
          <InstallView
            preferences={preferences}
            onUpdatePreferences={updatePreferences}
          />
        </OverlayModal>
      )}

      {/* End-of-game Modals */}
      {showVictoryModal && game.phase === 'WON' && (
        <VictoryModal
          difficultyName={game.difficulty.name}
          clues={game.actualClues}
          elapsedSeconds={game.elapsedSeconds}
          mistakes={game.mistakes}
          hintsUsed={game.hintsUsed}
          breakdown={liveBreakdown}
          isNewBest={isNewBestWin}
          onNewPuzzle={() => {
            setShowVictoryModal(false);
            setActiveOverlay('levels');
          }}
          onClose={() => setShowVictoryModal(false)}
        />
      )}

      {game.phase === 'GAME_OVER' && activeOverlay !== 'levels' && (
        <GameOverModal
          difficultyName={game.difficulty.name}
          elapsedSeconds={game.elapsedSeconds}
          filledCount={solvedCellsCount}
          totalEmpty={totalEmptyCells}
          onRetrySame={retrySameBoard}
          onNewPuzzle={() => setActiveOverlay('levels')}
        />
      )}

      <OfflineIndicator />
    </div>
  );
}
