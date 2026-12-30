import React, { useState } from 'react';
import { Check, Copy, Download, Moon, Share, Smartphone, Sun, Volume2, VolumeX } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';
import type { UserPreferences } from '../types/sudoku';

interface InstallViewProps {
  preferences: UserPreferences;
  onUpdatePreferences: (patch: Partial<UserPreferences>) => void;
}

export const InstallView: React.FC<InstallViewProps> = ({
  preferences,
  onUpdatePreferences,
}) => {
  const { isInstallable, isInstalled, install } = usePWAInstall();
  const [copiedUrl, setCopiedUrl] = useState(false);

  const currentUrl = typeof window !== 'undefined' ? window.location.origin : '';
  const isCapacitorNative =
    typeof window !== 'undefined' &&
    /^https?:\/\/localhost$/i.test(window.location.origin);
  const isTemporaryPreview =
    typeof window !== 'undefined' &&
    /(^https?:\/\/ais-(dev|pre)-)/i.test(window.location.origin);

  async function handleCopyLink() {
    if (!currentUrl) return;
    try {
      await navigator.clipboard.writeText(currentUrl);
      setCopiedUrl(true);
      window.setTimeout(() => setCopiedUrl(false), 2000);
    } catch {
      // Clipboard fallback ignored gracefully
    }
  }

  return (
    <div className="space-y-6">
      {/* Gameplay Preferences First — Immediately actionable on the installed phone app */}
      <section className="p-5 rounded-2xl bg-white dark:bg-[#181A1F] border border-[#E4E4E0] dark:border-[#2A2D36] space-y-4">
        <h3 className="font-display text-sm font-semibold text-[#18181B] dark:text-[#F4F4F5]">
          Gameplay Preferences
        </h3>

        <div className="divide-y divide-[#ECECE8] dark:divide-[#262932]">
          {/* Theme */}
          <div className="py-3 first:pt-0 flex items-center justify-between gap-4">
            <div>
              <p className="text-sm font-medium text-[#18181B] dark:text-[#F4F4F5]">
                Appearance
              </p>
              <p className="text-xs text-[#71717A] dark:text-[#A1A1AA]">
                Paper light or graphite dark theme
              </p>
            </div>
            <button
              type="button"
              onClick={() =>
                onUpdatePreferences({
                  theme: preferences.theme === 'dark' ? 'light' : 'dark',
                })
              }
              className="min-h-[44px] inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border border-[#E4E4E0] dark:border-[#2A2D36] text-xs font-medium text-[#18181B] dark:text-[#F4F4F5] hover:bg-[#F6F6F4] dark:hover:bg-[#22252E] transition whitespace-nowrap"
            >
              {preferences.theme === 'dark' ? (
                <>
                  <Moon className="w-3.5 h-3.5" />
                  Dark
                </>
              ) : (
                <>
                  <Sun className="w-3.5 h-3.5" />
                  Light
                </>
              )}
            </button>
          </div>

          {/* Sound */}
          <div className="py-3 flex items-center justify-between gap-4">
            <div>
              <p className="text-sm font-medium text-[#18181B] dark:text-[#F4F4F5]">
                Tactile Sound Effects
              </p>
              <p className="text-xs text-[#71717A] dark:text-[#A1A1AA]">
                Subtle audio feedback on entries and solves
              </p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={preferences.soundEnabled}
              onClick={() =>
                onUpdatePreferences({ soundEnabled: !preferences.soundEnabled })
              }
              className={`min-h-[44px] inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border text-xs font-medium transition whitespace-nowrap ${
                preferences.soundEnabled
                  ? 'bg-[#18181B] text-white border-[#18181B] dark:bg-[#F4F4F5] dark:text-[#111215] dark:border-[#F4F4F5]'
                  : 'border-[#E4E4E0] dark:border-[#2A2D36] text-[#52525B] dark:text-[#A1A1AA]'
              }`}
            >
              {preferences.soundEnabled ? (
                <>
                  <Volume2 className="w-3.5 h-3.5" />
                  On
                </>
              ) : (
                <>
                  <VolumeX className="w-3.5 h-3.5" />
                  Muted
                </>
              )}
            </button>
          </div>

          {/* Auto-clear notes */}
          <div className="py-3 flex items-center justify-between gap-4">
            <div>
              <p className="text-sm font-medium text-[#18181B] dark:text-[#F4F4F5]">
                Auto-Clear Notes
              </p>
              <p className="text-xs text-[#71717A] dark:text-[#A1A1AA]">
                Remove matching notes in row, column, and box
              </p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={preferences.autoClearNotes}
              onClick={() =>
                onUpdatePreferences({ autoClearNotes: !preferences.autoClearNotes })
              }
              className={`min-h-[44px] min-w-[64px] px-3.5 py-2 rounded-xl border text-xs font-medium transition whitespace-nowrap ${
                preferences.autoClearNotes
                  ? 'bg-[#18181B] text-white border-[#18181B] dark:bg-[#F4F4F5] dark:text-[#111215] dark:border-[#F4F4F5]'
                  : 'border-[#E4E4E0] dark:border-[#2A2D36] text-[#52525B] dark:text-[#A1A1AA]'
              }`}
            >
              {preferences.autoClearNotes ? 'On' : 'Off'}
            </button>
          </div>

          {/* Highlight matching digits */}
          <div className="py-3 last:pb-0 flex items-center justify-between gap-4">
            <div>
              <p className="text-sm font-medium text-[#18181B] dark:text-[#F4F4F5]">
                Highlight Same Numbers
              </p>
              <p className="text-xs text-[#71717A] dark:text-[#A1A1AA]">
                Subtly accent matching digits and pencil notes
              </p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={preferences.highlightMatching}
              onClick={() =>
                onUpdatePreferences({
                  highlightMatching: !preferences.highlightMatching,
                })
              }
              className={`min-h-[44px] min-w-[64px] px-3.5 py-2 rounded-xl border text-xs font-medium transition whitespace-nowrap ${
                preferences.highlightMatching
                  ? 'bg-[#18181B] text-white border-[#18181B] dark:bg-[#F4F4F5] dark:text-[#111215] dark:border-[#F4F4F5]'
                  : 'border-[#E4E4E0] dark:border-[#2A2D36] text-[#52525B] dark:text-[#A1A1AA]'
              }`}
            >
              {preferences.highlightMatching ? 'On' : 'Off'}
            </button>
          </div>
        </div>
      </section>

      {/* Phone Install / Standalone APK Info */}
      <section className="p-5 rounded-2xl bg-white dark:bg-[#181A1F] border border-[#E4E4E0] dark:border-[#2A2D36] space-y-4">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h3 className="font-display text-sm font-semibold text-[#18181B] dark:text-[#F4F4F5]">
              Phone App &amp; Offline Mode
            </h3>
            <p className="mt-1 text-xs text-[#52525B] dark:text-[#A1A1AA] leading-relaxed">
              {isCapacitorNative || isInstalled
                ? 'Running as an installed standalone app. All puzzles, notes, custom levels, and scores work 100% offline on your device.'
                : 'Install to your home screen or build the standalone Android APK for permanent offline play.'}
            </p>
          </div>
          <div className="w-9 h-9 rounded-xl bg-[#F6F6F4] dark:bg-[#22252E] flex items-center justify-center text-[#2563EB] dark:text-[#60A5FA] shrink-0">
            <Smartphone className="w-4 h-4" />
          </div>
        </div>

        {isTemporaryPreview && (
          <div className="p-3.5 rounded-xl bg-[#F6F6F4] dark:bg-[#111215] border border-[#DFDFD9] dark:border-[#2C303A] text-xs text-[#52525B] dark:text-[#A1A1AA]">
            <p className="font-medium text-[#18181B] dark:text-[#F4F4F5]">
              Temporary preview link detected
            </p>
            <p className="mt-1 leading-relaxed">
              Publish the app first for a permanent PWA link, or download the standalone Android APK built via GitHub Actions.
            </p>
          </div>
        )}

        {isInstallable && !isInstalled && !isCapacitorNative && (
          <button
            type="button"
            onClick={install}
            className="w-full min-h-[48px] inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#2563EB] text-white text-sm font-medium hover:opacity-95 active:scale-[0.98] transition"
          >
            <Download className="w-4 h-4" />
            Install Kanso Sudoku Now
          </button>
        )}

        {!isCapacitorNative && (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-3 border-t border-[#ECECE8] dark:border-[#262932] text-xs text-[#52525B] dark:text-[#A1A1AA]">
              <div>
                <p className="font-semibold text-[#18181B] dark:text-[#F4F4F5]">
                  iPhone &amp; iPad (Safari)
                </p>
                <ol className="mt-1.5 space-y-1 list-decimal list-inside">
                  <li>Open the published link in Safari.</li>
                  <li>
                    Tap{' '}
                    <Share className="inline w-3 h-3 -mt-0.5 mx-0.5 text-[#2563EB] dark:text-[#60A5FA]" />
                    <strong>Share</strong> → <strong>Add to Home Screen</strong>.
                  </li>
                </ol>
              </div>
              <div>
                <p className="font-semibold text-[#18181B] dark:text-[#F4F4F5]">
                  Android (APK or Chrome)
                </p>
                <ol className="mt-1.5 space-y-1 list-decimal list-inside">
                  <li>Build <code className="font-mono">Kanso-Sudoku.apk</code> via GitHub Actions, or</li>
                  <li>Open published link in Chrome → <strong>Install app</strong>.</li>
                </ol>
              </div>
            </div>

            {currentUrl && (
              <div className="pt-3 border-t border-[#ECECE8] dark:border-[#262932]">
                <div className="flex items-center gap-2">
                  <code className="flex-1 min-w-0 truncate px-3 py-2 rounded-xl bg-[#F6F6F4] dark:bg-[#111215] border border-[#E4E4E0] dark:border-[#2A2D36] font-mono text-xs text-[#18181B] dark:text-[#E4E4E7]">
                    {currentUrl}
                  </code>
                  <button
                    type="button"
                    onClick={handleCopyLink}
                    className="min-h-[40px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-[#E4E4E0] dark:border-[#2A2D36] text-xs font-medium text-[#18181B] dark:text-[#F4F4F5] hover:bg-[#F6F6F4] dark:hover:bg-[#22252E] transition whitespace-nowrap shrink-0"
                  >
                    {copiedUrl ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-[#2563EB] dark:text-[#60A5FA]" />
                        Copied
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        Copy
                      </>
                    )}
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </section>
    </div>
  );
};
