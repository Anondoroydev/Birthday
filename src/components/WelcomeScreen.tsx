import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Heart, Gift } from 'lucide-react';
import { SurpriseConfig } from '../types';
import { triggerConfettiBurst, triggerHeartRain } from '../utils/confetti';
import { romanticAudio } from '../utils/audioManager';

interface WelcomeScreenProps {
  config: SurpriseConfig;
  onOpenSurprise: () => void;
}

export const WelcomeScreen: React.FC<WelcomeScreenProps> = ({ config, onOpenSurprise }) => {
  const [curtainLifted, setCurtainLifted] = useState(false);
  const [countdown, setCountdown] = useState<number | null>(null);

  const handleStartReveal = () => {
    // Start music on first interaction
    romanticAudio.play(true);

    // 3, 2, 1 Countdown then smooth curtain sliding animation
    setCountdown(3);
    const interval = setInterval(() => {
      setCountdown((prev) => {
        if (prev === null || prev <= 1) {
          clearInterval(interval);
          setCurtainLifted(true);
          triggerConfettiBurst();
          triggerHeartRain();
          setTimeout(() => {
            onOpenSurprise();
          }, 1400);
          return null;
        }
        return prev - 1;
      });
    }, 600);
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-[calc(100dvh-72px)] px-3 sm:px-4 py-3 text-center relative">
      {/* Retro Envelope / Stage Curtain Frame (TikTok 6s reference) */}
      <motion.div
        initial={{ opacity: 0, scale: 0.92, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
        className="w-full max-w-sm sm:max-w-md bg-white/95 backdrop-blur-md rounded-2xl border-2 border-[#47233e] shadow-[4px_5px_0px_rgba(71,35,62,0.85)] sm:shadow-[6px_8px_0px_rgba(71,35,62,0.85)] overflow-hidden relative"
      >
        {/* Retro Header */}
        <div className="bg-gradient-to-r from-pink-400 via-pink-500 to-purple-400 px-3.5 sm:px-4 py-2 sm:py-2.5 flex items-center justify-between border-b-2 border-[#47233e] text-white">
          <div className="flex items-center gap-1.5 font-retro text-[11px] sm:text-xs font-bold uppercase tracking-wider">
            <span className="w-2.5 h-2.5 rounded-full bg-white animate-pulse" />
            DO_NOT_OPEN.EXE
          </div>
          <div className="flex gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-white/40 inline-block" />
            <span className="w-2.5 h-2.5 rounded-full bg-white/70 inline-block" />
            <span className="w-2.5 h-2.5 rounded-full bg-rose-400 inline-block" />
          </div>
        </div>

        {/* Content Box */}
        <div className="p-4 sm:p-8 flex flex-col items-center relative overflow-hidden bg-gradient-to-b from-rose-50/70 via-pink-50/40 to-purple-50/70">
          {/* Delivery badge */}
          <div className="inline-flex items-center gap-1.5 text-[11px] sm:text-xs font-semibold text-pink-700 bg-pink-100/90 border border-pink-200/80 rounded-full px-3.5 py-1 mb-4 sm:mb-5 shadow-xs max-w-full">
            <span className="truncate">Special Delivery for {config.recipientName}</span>
          </div>

          {/* Curtain / Stage Visual Container */}
          <div className="relative w-full max-w-[240px] sm:max-w-[288px] aspect-square rounded-2xl bg-gradient-to-br from-pink-200 via-rose-100 to-purple-200 p-2 border-2 border-[#47233e]/30 flex flex-col items-center justify-center shadow-inner overflow-hidden mb-5 sm:mb-6">
            <AnimatePresence mode="wait">
              {countdown !== null ? (
                /* Countdown state */
                <motion.div
                  key="countdown"
                  initial={{ scale: 0.3, opacity: 0 }}
                  animate={{ scale: [1, 1.25, 1], opacity: 1 }}
                  exit={{ scale: 2, opacity: 0 }}
                  transition={{ duration: 0.5 }}
                  className="flex flex-col items-center justify-center z-30"
                >
                  <span className="font-retro text-7xl font-extrabold text-pink-600 drop-shadow-lg">
                    {countdown}
                  </span>
                  <span className="text-xs font-retro text-purple-700 tracking-widest mt-2 uppercase font-bold">
                    Unveiling your gift...
                  </span>
                </motion.div>
              ) : (
                /* Stage Curtain State with animated opening curtains */
                <div className="w-full h-full relative flex flex-col items-center justify-center overflow-hidden">
                  {/* Inside Content (Revealed when curtains part) */}
                  <div className="absolute inset-0 flex flex-col items-center justify-center bg-gradient-to-b from-rose-100 to-pink-100 p-4">
                    <motion.div
                      animate={{ scale: [1, 1.1, 1], rotate: [0, -3, 3, 0] }}
                      transition={{ duration: 2, repeat: Infinity }}
                      className="text-6xl mb-2"
                    >
                      🎁
                    </motion.div>
                    <p className="font-retro font-bold text-pink-600 text-sm">
                      HAPPY BIRTHDAY!
                    </p>
                    <p className="text-xs text-purple-700 font-medium">
                      Your journey begins now 💖
                    </p>
                  </div>

                  {/* Left Velvet Curtain */}
                  <motion.div
                    animate={
                      curtainLifted
                        ? { x: '-110%', opacity: 0.3 }
                        : { x: '0%', opacity: 1 }
                    }
                    transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1] }}
                    className="absolute top-0 bottom-0 left-0 w-1/2 bg-gradient-to-r from-rose-500 via-pink-500 to-rose-400 border-r border-[#47233e]/30 z-20 shadow-xl flex flex-col justify-between p-2"
                  >
                    {/* Curtain fabric folds */}
                    <div className="w-full h-full flex justify-around opacity-30">
                      <div className="w-1.5 h-full bg-black/20 rounded-full" />
                      <div className="w-1.5 h-full bg-white/30 rounded-full" />
                      <div className="w-1.5 h-full bg-black/20 rounded-full" />
                    </div>
                  </motion.div>

                  {/* Right Velvet Curtain */}
                  <motion.div
                    animate={
                      curtainLifted
                        ? { x: '110%', opacity: 0.3 }
                        : { x: '0%', opacity: 1 }
                    }
                    transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1] }}
                    className="absolute top-0 bottom-0 right-0 w-1/2 bg-gradient-to-l from-rose-500 via-pink-500 to-rose-400 border-l border-[#47233e]/30 z-20 shadow-xl flex flex-col justify-between p-2"
                  >
                    {/* Curtain fabric folds */}
                    <div className="w-full h-full flex justify-around opacity-30">
                      <div className="w-1.5 h-full bg-black/20 rounded-full" />
                      <div className="w-1.5 h-full bg-white/30 rounded-full" />
                      <div className="w-1.5 h-full bg-black/20 rounded-full" />
                    </div>
                  </motion.div>

                  {/* Center Curtain Tassel & Warning Seal (Before opening) */}
                  {!curtainLifted && (
                    <motion.div
                      initial={{ scale: 0.9 }}
                      animate={{ scale: [1, 1.06, 1] }}
                      transition={{ duration: 2.5, repeat: Infinity, ease: 'easeInOut' }}
                      className="z-30 flex flex-col items-center cursor-pointer"
                      onClick={handleStartReveal}
                      title="Tap to Open"
                    >
                      <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-gradient-to-br from-pink-400 via-rose-500 to-purple-600 text-white p-1 mx-auto flex items-center justify-center shadow-2xl border-2 border-white hover:scale-105 transition-transform">
                        <Gift className="w-8 h-8 sm:w-10 sm:h-10 text-white animate-bounce" />
                      </div>

                      {/* Golden tassel pull cord */}
                      <div className="w-1.5 h-6 bg-gradient-to-b from-amber-400 to-amber-600 shadow-xs" />
                      <div className="w-4 h-4 rounded-full bg-amber-400 border border-amber-600 shadow-xs" />
                    </motion.div>
                  )}

                  {/* Curtain notice tag */}
                  {!curtainLifted && (
                    <div className="z-30 absolute bottom-3 bg-white/95 border border-[#47233e] rounded-lg px-3 py-1.5 shadow-md">
                      <p className="font-retro text-[11px] font-bold text-[#47233e] uppercase tracking-wider">
                        {config.curtainNotice}
                      </p>
                    </div>
                  )}
                </div>
              )}
            </AnimatePresence>
          </div>

          <h2 className="text-lg sm:text-2xl font-extrabold text-slate-800 mb-1">
            {config.recipientName}'s Birthday Gift
          </h2>

          <button
            type="button"
            onClick={handleStartReveal}
            className="w-full min-h-[46px] mt-3 py-3 px-5 rounded-xl bg-gradient-to-r from-pink-500 via-rose-500 to-purple-600 text-white font-bold text-sm shadow-md hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center justify-center gap-2 cursor-pointer border border-white/40"
          >
            <Heart className="w-4 h-4 fill-white animate-pulse shrink-0" />
            <span>Touch to Open Your Surprise →</span>
          </button>
        </div>
      </motion.div>
    </div>
  );
};
