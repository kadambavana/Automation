import {useEffect} from 'react';
import {CheckCircle2, X} from 'lucide-react';
import {AnimatePresence, motion} from 'motion/react';

export interface ToastMessage {
  id: number;
  title: string;
  description: string;
}

interface ToastProps {
  toast: ToastMessage | null;
  onDismiss: () => void;
  durationMs?: number;
}

export function Toast({toast, onDismiss, durationMs = 6000}: ToastProps) {
  useEffect(() => {
    if (!toast) {
      return;
    }
    const timer = window.setTimeout(onDismiss, durationMs);
    return () => window.clearTimeout(timer);
  }, [toast, onDismiss, durationMs]);

  return (
    <div
      aria-live="polite"
      aria-atomic="true"
      className="fixed bottom-4 left-4 right-4 sm:left-auto sm:bottom-6 sm:right-6 sm:w-96 z-50 pointer-events-none"
    >
      <AnimatePresence mode="wait">
        {toast && (
          <motion.div
            key={toast.id}
            role="status"
            initial={{opacity: 0, y: 12}}
            animate={{opacity: 1, y: 0}}
            exit={{opacity: 0, y: 8}}
            transition={{duration: 0.18, ease: [0.16, 1, 0.3, 1]}}
            className="pointer-events-auto rounded-xl bg-[#13151A]/95 backdrop-blur-md border border-[#E5A93C]/50 shadow-2xl p-4 flex items-start gap-3"
          >
            <CheckCircle2 className="w-5 h-5 text-[#E5A93C] shrink-0 mt-0.5" />
            <div className="flex-1 min-w-0 space-y-0.5">
              <p className="font-display text-sm font-semibold text-[#F4F4F0]">{toast.title}</p>
              <p className="text-xs text-[#A1A6B0] leading-relaxed">{toast.description}</p>
            </div>
            <button
              type="button"
              onClick={onDismiss}
              aria-label="Dismiss notification"
              className="w-8 h-8 -mt-1 -mr-1 rounded-lg inline-flex items-center justify-center text-[#8E94A0] hover:text-[#F4F4F0] hover:bg-white/[0.06] transition-colors shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E5A93C]"
            >
              <X className="w-4 h-4" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
