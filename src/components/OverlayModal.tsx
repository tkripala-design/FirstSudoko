import React, { useEffect } from 'react';
import { X } from 'lucide-react';

interface OverlayModalProps {
  title: string;
  subtitle?: string;
  onClose: () => void;
  children: React.ReactNode;
}

export const OverlayModal: React.FC<OverlayModalProps> = ({
  title,
  subtitle,
  onClose,
  children,
}) => {
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="overlay-modal-title"
      className="fixed inset-0 z-[60] flex items-end sm:items-center justify-center bg-black/50 backdrop-blur-xs p-0 sm:p-4 overflow-hidden"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-full sm:max-w-2xl min-w-0 max-h-[88dvh] flex flex-col rounded-t-3xl sm:rounded-2xl bg-[#F6F6F4] dark:bg-[#111215] border-t sm:border border-[#E4E4E0] dark:border-[#2A2D36] shadow-2xl overflow-hidden">
        {/* Grab handle on mobile */}
        <div className="pt-2.5 pb-1 sm:hidden flex justify-center shrink-0">
          <div className="w-10 h-1 rounded-full bg-[#D4D4CE] dark:bg-[#323642]" />
        </div>

        {/* Sticky Modal Header */}
        <div className="px-4 py-3.5 sm:px-6 sm:py-4 flex items-center justify-between gap-3 border-b border-[#E4E4E0] dark:border-[#242730] bg-white dark:bg-[#181A1F] shrink-0 min-w-0">
          <div className="min-w-0 flex-1">
            <h2
              id="overlay-modal-title"
              className="font-display text-lg font-bold tracking-tight text-[#18181B] dark:text-[#F4F4F5] truncate"
            >
              {title}
            </h2>
            {subtitle && (
              <p className="text-xs text-[#71717A] dark:text-[#A1A1AA] truncate">
                {subtitle}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={`Close ${title}`}
            className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-[#52525B] dark:text-[#A1A1AA] hover:bg-[#EFEFEB] dark:hover:bg-[#22252E] hover:text-[#18181B] dark:hover:text-[#F4F4F5] transition shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 min-w-0 overflow-y-auto overflow-x-hidden px-4 sm:px-6 py-5 pb-safe">
          {children}
        </div>
      </div>
    </div>
  );
};
