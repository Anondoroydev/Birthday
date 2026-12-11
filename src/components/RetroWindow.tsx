import React from 'react';
import { motion } from 'motion/react';

interface RetroWindowProps {
  title: string;
  badge?: string;
  children: React.ReactNode;
  className?: string;
  onClose?: () => void;
  maxWidth?: string;
}

export const RetroWindow: React.FC<RetroWindowProps> = ({
  title,
  badge,
  children,
  className = '',
  onClose,
  maxWidth = 'max-w-xl',
}) => {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.96, y: 12 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.96, y: -12 }}
      transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
      className={`w-full ${maxWidth} mx-auto bg-white/95 backdrop-blur-md rounded-2xl border-2 border-[#47233e] shadow-[4px_5px_0px_rgba(71,35,62,0.85),0_16px_32px_-12px_rgba(168,85,247,0.22)] sm:shadow-[6px_8px_0px_rgba(71,35,62,0.85),0_20px_40px_-15px_rgba(168,85,247,0.25)] overflow-hidden flex flex-col ${className}`}
    >
      {/* Retro Window Titlebar */}
      <div className="bg-gradient-to-r from-pink-400 via-pink-500 to-purple-400 px-3 sm:px-4 py-2 sm:py-2.5 flex items-center justify-between gap-2 border-b-2 border-[#47233e] select-none text-white">
        <div className="flex items-center gap-1.5 sm:gap-2 min-w-0">
          <span className="font-retro text-[11px] sm:text-sm font-bold tracking-wider uppercase text-white drop-shadow-sm whitespace-nowrap shrink-0">
            {title}
          </span>
          {badge && (
            <span className="text-[10px] sm:text-[11px] text-white/90 font-medium truncate">
              · {badge}
            </span>
          )}
        </div>

        {/* Window controls */}
        <div className="flex items-center gap-1 shrink-0">
          <span className="w-4 h-4 sm:w-5 sm:h-5 rounded-md bg-white/30 text-[#47233e] flex items-center justify-center text-[10px] sm:text-xs font-bold border border-pink-700/30">
            _
          </span>
          <span className="w-4 h-4 sm:w-5 sm:h-5 rounded-md bg-white/30 text-[#47233e] flex items-center justify-center text-[9px] sm:text-[10px] font-bold border border-pink-700/30">
            □
          </span>
          {onClose ? (
            <button
              type="button"
              onClick={onClose}
              className="w-4 h-4 sm:w-5 sm:h-5 rounded-md bg-rose-500/85 hover:bg-rose-600 text-white flex items-center justify-center text-[11px] sm:text-xs font-bold transition-all border border-rose-800/40 cursor-pointer"
              title="Close"
            >
              ×
            </button>
          ) : (
            <span className="w-4 h-4 sm:w-5 sm:h-5 rounded-md bg-rose-500/80 text-white flex items-center justify-center text-[11px] sm:text-xs font-bold border border-rose-800/40">
              ×
            </span>
          )}
        </div>
      </div>

      {/* Window Body */}
      <div className="p-3.5 sm:p-6 relative flex-1 flex flex-col bg-gradient-to-b from-white/95 via-rose-50/30 to-purple-50/30">
        {children}
      </div>
    </motion.div>
  );
};
