import React from 'react';
import { motion } from 'motion/react';
import { Star } from 'lucide-react';
import { SurpriseConfig } from '../types';
import { RetroWindow } from './RetroWindow';
import { triggerConfettiBurst } from '../utils/confetti';

interface IntroPartyScreenProps {
  config: SurpriseConfig;
  onNext: () => void;
}

export const IntroPartyScreen: React.FC<IntroPartyScreenProps> = ({ config, onNext }) => {
  const handleStart = () => {
    triggerConfettiBurst();
    onNext();
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-[calc(100dvh-72px)] px-3 sm:px-4 py-3">
      <RetroWindow title="PARTY.EXE" badge="SURPRISE READY" maxWidth="max-w-md">
        <div className="flex flex-col items-center text-center py-2 sm:py-4">
          {/* Animated Cute Party Mascot / Icon */}
          <motion.div
            initial={{ scale: 0.5, rotate: -10 }}
            animate={{ scale: [1, 1.08, 1], rotate: [-2, 2, -2] }}
            transition={{ duration: 2.5, repeat: Infinity, ease: 'easeInOut' }}
            onClick={handleStart}
            className="w-24 h-24 sm:w-28 sm:h-28 rounded-2xl bg-gradient-to-tr from-pink-100 to-purple-100 border-2 border-[#47233e] flex items-center justify-center p-3 shadow-md mb-5 sm:mb-6 relative cursor-pointer hover:scale-105 active:scale-95 transition-transform"
            title="Tap to Start the Surprise!"
          >
            {/* Cute Cat with party hat and cake illustration */}
            <div className="relative flex flex-col items-center">
              <span className="text-5xl select-none">🐱</span>
              {/* Party hat overlay */}
              <span className="absolute -top-3 right-5 text-2xl select-none">🎉</span>
              {/* Little slice of cake */}
              <span className="absolute -bottom-2 -right-2 text-2xl select-none">🍰</span>
            </div>

            <div className="absolute -top-2 -left-2 bg-yellow-300 text-yellow-900 rounded-full p-1 border border-yellow-500 shadow-xs">
              <Star className="w-3.5 h-3.5 fill-current" />
            </div>
          </motion.div>

          {/* Headline */}
          <h2 className="text-xl sm:text-3xl font-extrabold text-[#47233e] mb-3 leading-tight tracking-tight">
            {config.recipientName} was born{' '}
            <span className="text-pink-600 bg-pink-100 px-2 py-0.5 rounded-lg border border-pink-300 inline-block my-0.5">
              {config.age} years
            </span>{' '}
            ago today!
          </h2>

          <p className="text-xs sm:text-base text-slate-600 mb-4 max-w-sm leading-relaxed">
            {config.introMessage}
          </p>

          <button
            type="button"
            onClick={handleStart}
            className="w-full min-h-[46px] mt-2 py-3 px-5 rounded-xl bg-gradient-to-r from-pink-500 via-rose-500 to-purple-600 text-white font-bold text-sm shadow-md hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center justify-center gap-2 cursor-pointer border border-white/40"
          >
            <span>Next: Birthday Cake & Candles 🎂 →</span>
          </button>
        </div>
      </RetroWindow>
    </div>
  );
};
