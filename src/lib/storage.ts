import type {
  ActiveGameState,
  CompletedGameRecord,
  DifficultyPreset,
  UserPreferences,
} from '../types/sudoku';

const KEYS = {
  ACTIVE_GAME: 'kanso_sudoku_active_game_v1',
  CUSTOM_DIFFICULTIES: 'kanso_sudoku_custom_difficulties_v1',
  HISTORY: 'kanso_sudoku_history_v1',
  PREFERENCES: 'kanso_sudoku_preferences_v1',
} as const;

export const DEFAULT_PREFERENCES: UserPreferences = {
  theme: 'light',
  soundEnabled: true,
  autoClearNotes: true,
  highlightMatching: true,
};

function safeRead<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function safeWrite(key: string, value: unknown): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function loadActiveGame(): ActiveGameState | null {
  const data = safeRead<ActiveGameState | null>(KEYS.ACTIVE_GAME, null);
  if (!data || !Array.isArray(data.givens) || data.givens.length !== 81) {
    return null;
  }
  return data;
}

export function saveActiveGame(game: ActiveGameState | null): void {
  if (!game) {
    try {
      window.localStorage.removeItem(KEYS.ACTIVE_GAME);
    } catch {
      // ignore
    }
    return;
  }
  safeWrite(KEYS.ACTIVE_GAME, game);
}

export function loadCustomDifficulties(): DifficultyPreset[] {
  const list = safeRead<DifficultyPreset[]>(KEYS.CUSTOM_DIFFICULTIES, []);
  return Array.isArray(list) ? list : [];
}

export function saveCustomDifficulties(presets: DifficultyPreset[]): void {
  safeWrite(KEYS.CUSTOM_DIFFICULTIES, presets);
}

export function loadHistory(): CompletedGameRecord[] {
  const list = safeRead<CompletedGameRecord[]>(KEYS.HISTORY, []);
  return Array.isArray(list) ? list : [];
}

export function saveHistory(records: CompletedGameRecord[]): void {
  // Keep latest 200 completed games
  safeWrite(KEYS.HISTORY, records.slice(0, 200));
}

export function loadPreferences(): UserPreferences {
  const saved = safeRead<Partial<UserPreferences>>(KEYS.PREFERENCES, {});
  const prefersDark =
    typeof window !== 'undefined' &&
    window.matchMedia &&
    window.matchMedia('(prefers-color-scheme: dark)').matches;

  return {
    theme: saved.theme ?? (prefersDark ? 'dark' : 'light'),
    soundEnabled: saved.soundEnabled ?? DEFAULT_PREFERENCES.soundEnabled,
    autoClearNotes: saved.autoClearNotes ?? DEFAULT_PREFERENCES.autoClearNotes,
    highlightMatching: saved.highlightMatching ?? DEFAULT_PREFERENCES.highlightMatching,
  };
}

export function savePreferences(prefs: UserPreferences): void {
  safeWrite(KEYS.PREFERENCES, prefs);
}
