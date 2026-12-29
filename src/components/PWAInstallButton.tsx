import React, { useState } from 'react';
import { Download, Share, Smartphone, WifiOff } from 'lucide-react';
import { useOnlineStatus, usePWAInstall } from '../hooks/usePWAInstall';

export const PWAInstallButton: React.FC = () => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={install}
        className="min-h-[44px] inline-flex items-center gap-2 rounded-xl bg-[#2563EB] px-4 py-2 text-xs font-medium text-white hover:opacity-95 active:scale-[0.98] transition whitespace-nowrap shrink-0"
      >
        <Download className="w-4 h-4" />
        Install App
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          type="button"
          onClick={() => setShowIOSGuide(true)}
          className="min-h-[44px] inline-flex items-center gap-2 rounded-xl border border-[#DFDFD9] dark:border-[#2C303A] px-3.5 py-2 text-xs font-medium text-[#18181B] dark:text-[#F4F4F5] hover:bg-[#EFEFEB] dark:hover:bg-[#22252E] transition whitespace-nowrap shrink-0"
        >
          <Smartphone className="w-4 h-4" />
          Add to iPhone
        </button>

        {showIOSGuide && (
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="ios-install-title"
            className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/45 backdrop-blur-xs p-0 sm:p-4"
          >
            <div className="w-full sm:max-w-sm rounded-t-3xl sm:rounded-2xl bg-white dark:bg-[#181A1F] border-t sm:border border-[#E4E4E0] dark:border-[#2A2D36] p-6 shadow-xl">
              <div className="w-10 h-1 bg-[#D4D4CE] dark:bg-[#323642] rounded-full mx-auto mb-4 sm:hidden" />
              <h3
                id="ios-install-title"
                className="font-display text-lg font-semibold text-[#18181B] dark:text-[#F4F4F5]"
              >
                Install on iPhone or iPad
              </h3>
              <ol className="mt-3 space-y-2.5 text-sm text-[#52525B] dark:text-[#A1A1AA] list-decimal list-inside">
                <li>
                  Open this page in <strong>Safari</strong> and tap the{' '}
                  <Share className="inline w-3.5 h-3.5 -mt-0.5 mx-0.5 text-[#2563EB] dark:text-[#60A5FA]" />
                  <strong>Share</strong> button.
                </li>
                <li>
                  Scroll down and tap <strong>Add to Home Screen</strong>.
                </li>
                <li>
                  Tap <strong>Add</strong>. Kanso Sudoku launches fullscreen and works offline.
                </li>
              </ol>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="mt-5 w-full min-h-[44px] rounded-xl bg-[#18181B] text-white dark:bg-[#F4F4F5] dark:text-[#111215] py-2.5 text-sm font-medium hover:opacity-90 transition"
              >
                Got it
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  return null;
};

export const OfflineIndicator: React.FC = () => {
  const isOnline = useOnlineStatus();

  if (isOnline) return null;

  return (
    <div
      role="status"
      className="fixed bottom-4 left-4 right-4 sm:right-auto z-50 inline-flex items-center gap-2 rounded-xl bg-[#18181B] dark:bg-[#F4F4F5] px-3.5 py-2 text-xs font-medium text-white dark:text-[#111215] shadow-lg"
    >
      <WifiOff className="w-3.5 h-3.5 shrink-0" />
      <span>Offline mode — puzzles and scores continue saving locally.</span>
    </div>
  );
};
