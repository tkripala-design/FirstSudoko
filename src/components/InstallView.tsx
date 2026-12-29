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
  const isTemporaryPreview =
    typeof window !== 'undefined' &&
    /(^https?:\/\/ais-(dev|pre)-|localhost|127\.0\.0\.1)/i.test(window.location.origin);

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
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-10">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#18181B] dark:text-[#F4F4F5] text-balance">
          Phone Install &amp; Preferences
        </h1>
        <p className="mt-1.5 text-sm text-[#52525B] dark:text-[#A1A1AA] max-w-2xl">
          Install Kanso Sudoku directly to your phone home screen as a standalone offline app—no app store required.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Phone Sideload / PWA Install Section */}
        <section className="lg:col-span-7 p-6 rounded-2xl bg-white dark:bg-[#181A1F] border border-[#E4E4E0] dark:border-[#2A2D36] space-y-6">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h2 className="font-display text-lg font-semibold text-[#18181B] dark:text-[#F4F4F5]">
                Install on Your Phone
              </h2>
              <p className="mt-1 text-sm text-[#52525B] dark:text-[#A1A1AA]">
                {isInstalled
                  ? 'Kanso Sudoku is currently running as an installed standalone app with full offline support.'
                  : 'Add to your home screen for fullscreen gameplay, instant launch, and complete offline puzzle generation.'}
              </p>
            </div>
            <div className="w-10 h-10 rounded-xl bg-[#F6F6F4] dark:bg-[#22252E] flex items-center justify-center text-[#2563EB] dark:text-[#60A5FA] shrink-0">
              <Smartphone className="w-5 h-5" />
            </div>
          </div>

          {isTemporaryPreview && (
            <div className="p-4 rounded-xl bg-[#F6F6F4] dark:bg-[#111215] border border-[#DFDFD9] dark:border-[#2C303A] text-sm text-[#52525B] dark:text-[#A1A1AA]">
              <p className="font-medium text-[#18181B] dark:text-[#F4F4F5]">
                Temporary preview link detected
              </p>
              <p className="mt-1 leading-relaxed">
                This preview URL sleeps when you close AI Studio and requires an active login session, so an app installed from it will stop loading later. <strong>Publish the app</strong> in AI Studio first and install from the permanent public URL—or push to GitHub to download the standalone Android APK below.
              </p>
            </div>
          )}

          {isInstallable && !isInstalled && (
            <button
              type="button"
              onClick={install}
              className="w-full min-h-[48px] inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#2563EB] text-white text-sm font-medium hover:opacity-95 active:scale-[0.98] transition"
            >
              <Download className="w-4 h-4" />
              Install Kanso Sudoku Now
            </button>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-4 border-t border-[#ECECE8] dark:border-[#262932]">
            <div>
              <h3 className="text-sm font-semibold text-[#18181B] dark:text-[#F4F4F5]">
                iPhone &amp; iPad (Safari)
              </h3>
              <ol className="mt-2.5 space-y-2 text-sm text-[#52525B] dark:text-[#A1A1AA] list-decimal list-inside">
                <li>Open this link in Safari on your iPhone.</li>
                <li>
                  Tap the{' '}
                  <Share className="inline w-3.5 h-3.5 -mt-0.5 mx-0.5 text-[#2563EB] dark:text-[#60A5FA]" />
                  <strong>Share</strong> button at the bottom bar.
                </li>
                <li>
                  Select <strong>Add to Home Screen</strong>, then tap <strong>Add</strong>.
                </li>
              </ol>
            </div>

            <div>
              <h3 className="text-sm font-semibold text-[#18181B] dark:text-[#F4F4F5]">
                Android (Chrome / Brave)
              </h3>
              <ol className="mt-2.5 space-y-2 text-sm text-[#52525B] dark:text-[#A1A1AA] list-decimal list-inside">
                <li>Open the published app link in Chrome on your phone.</li>
                <li>
                  Tap <strong>Install App</strong> above, or tap the browser menu (⋮).
                </li>
                <li>
                  Choose <strong>Install app</strong> or <strong>Add to Home screen</strong>.
                </li>
              </ol>
            </div>
          </div>

          <div className="pt-4 border-t border-[#ECECE8] dark:border-[#262932]">
            <h3 className="text-sm font-semibold text-[#18181B] dark:text-[#F4F4F5]">
              Android APK Sideload (Standalone Package)
            </h3>
            <p className="mt-1.5 text-sm text-[#52525B] dark:text-[#A1A1AA]">
              This project includes a ready-to-run Capacitor Android wrapper and GitHub Actions workflow (<code className="font-mono text-xs">.github/workflows/build-android-apk.yml</code>). Push the project to GitHub and download the compiled <code className="font-mono text-xs">Kanso-Sudoku.apk</code> directly from the Actions tab, or run <code className="font-mono text-xs">bash scripts/build-apk.sh</code> on a computer with JDK 21 and the Android SDK.
            </p>
          </div>

          {currentUrl && (
            <div className="pt-4 border-t border-[#ECECE8] dark:border-[#262932]">
              <p className="text-xs text-[#71717A] dark:text-[#8E8E98]">
                App URL to open on your phone
              </p>
              <div className="mt-2 flex items-center gap-2">
                <code className="flex-1 min-w-0 truncate px-3 py-2.5 rounded-xl bg-[#F6F6F4] dark:bg-[#111215] border border-[#E4E4E0] dark:border-[#2A2D36] font-mono text-xs text-[#18181B] dark:text-[#E4E4E7]">
                  {currentUrl}
                </code>
                <button
                  type="button"
                  onClick={handleCopyLink}
                  className="min-h-[44px] inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[#E4E4E0] dark:border-[#2A2D36] text-xs font-medium text-[#18181B] dark:text-[#F4F4F5] hover:bg-[#F6F6F4] dark:hover:bg-[#22252E] transition whitespace-nowrap shrink-0"
                >
                  {copiedUrl ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-[#2563EB] dark:text-[#60A5FA]" />
                      Copied
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      Copy Link
                    </>
                  )}
                </button>
              </div>
            </div>
          )}
        </section>

        {/* Preferences Panel */}
        <section className="lg:col-span-5 p-6 rounded-2xl bg-white dark:bg-[#181A1F] border border-[#E4E4E0] dark:border-[#2A2D36] space-y-5">
          <h2 className="font-display text-lg font-semibold text-[#18181B] dark:text-[#F4F4F5]">
            Gameplay Preferences
          </h2>

          <div className="divide-y divide-[#ECECE8] dark:divide-[#262932]">
            {/* Theme */}
            <div className="py-3.5 first:pt-0 flex items-center justify-between gap-4">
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
            <div className="py-3.5 flex items-center justify-between gap-4">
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
            <div className="py-3.5 flex items-center justify-between gap-4">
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
            <div className="py-3.5 last:pb-0 flex items-center justify-between gap-4">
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
      </div>
    </div>
  );
};
