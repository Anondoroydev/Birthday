import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Heart, RotateCcw } from 'lucide-react';
import { SurpriseConfig } from '../types';
import { RetroWindow } from './RetroWindow';
import { romanticAudio } from '../utils/audioManager';
import { triggerHeartRain } from '../utils/confetti';

interface LetterScreenProps {
  config: SurpriseConfig;
  onNext: () => void;
  onBack: () => void;
}

export const LetterScreen: React.FC<LetterScreenProps> = ({ config, onNext, onBack }) => {
  const [envelopeUnfolding, setEnvelopeUnfolding] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const [displayedText, setDisplayedText] = useState('');
  const [isTyping, setIsTyping] = useState(false);

  const fullLetterContent = `${config.letterSalutation}\n\n${config.letterBody}\n\n${config.letterClosing}`;

  const handleOpenEnvelope = () => {
    romanticAudio.playPaperUnfold();
    triggerHeartRain();
    setEnvelopeUnfolding(true);

    // Letter slides out, then expands into full text window
    setTimeout(() => {
      setIsOpen(true);
      setEnvelopeUnfolding(false);
      startTyping();
    }, 1200);
  };

  const startTyping = () => {
    setDisplayedText('');
    setIsTyping(true);
  };

  useEffect(() => {
    if (!isOpen || !isTyping) return;

    let currentIndex = 0;
    const interval = setInterval(() => {
      if (currentIndex < fullLetterContent.length) {
        setDisplayedText(fullLetterContent.slice(0, currentIndex + 1));
        currentIndex++;
      } else {
        setIsTyping(false);
        clearInterval(interval);
      }
    }, 28);

    return () => clearInterval(interval);
  }, [isOpen, isTyping, fullLetterContent]);

  const handleReplayTyping = () => {
    startTyping();
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-[calc(100dvh-72px)] px-3 sm:px-4 py-3 sm:py-4">
      <AnimatePresence mode="wait">
        {!isOpen ? (
          /* Sealed Envelope with Realistic Flap Flip and Slide-Out (TikTok 24s) */
          <RetroWindow
            key="sealed-letter"
            title="LETTER.EXE"
            badge="CONFIDENTIAL"
            maxWidth="max-w-md"
          >
            <div className="flex flex-col items-center text-center py-3 sm:py-6">
              <div className="mb-3 sm:mb-4">
                <h2 className="text-xl sm:text-2xl font-bold text-[#47233e] flex items-center justify-center gap-2 mb-1">
                  <span>A Letter For You</span>
                  <span>💌</span>
                </h2>
                <p className="text-xs sm:text-sm text-pink-600 font-medium">
                  Tap the wax seal to break the seal and read your letter
                </p>
              </div>

              {/* Envelope Container with 3D Perspective */}
              <div className="relative w-full max-w-[268px] sm:max-w-[288px] h-48 sm:h-56 my-3 flex items-center justify-center [perspective:1000px]">
                {/* Envelope Body */}
                <div className="relative w-full h-full bg-gradient-to-b from-rose-100 to-pink-200 rounded-xl border-2 border-[#47233e] shadow-xl flex items-center justify-center overflow-hidden">
                  {/* Parchment letter sliding up out of envelope */}
                  <motion.div
                    animate={
                      envelopeUnfolding
                        ? { y: -120, opacity: 1, scale: 1.05 }
                        : { y: 0, opacity: 0.8, scale: 0.95 }
                    }
                    transition={{ duration: 1.1, ease: 'easeInOut' }}
                    className="absolute inset-x-4 top-4 h-48 bg-[#fffef9] rounded-lg border border-pink-200 shadow-md p-3 flex flex-col items-center z-10"
                  >
                    <div className="w-12 h-1 bg-pink-300 rounded-full mb-2" />
                    <div className="w-full space-y-1.5 opacity-60">
                      <div className="w-3/4 h-1.5 bg-pink-200 rounded-sm" />
                      <div className="w-full h-1.5 bg-pink-200 rounded-sm" />
                      <div className="w-5/6 h-1.5 bg-pink-200 rounded-sm" />
                      <div className="w-2/3 h-1.5 bg-pink-200 rounded-sm" />
                    </div>
                    <span className="mt-auto text-xl">💖</span>
                  </motion.div>

                  {/* Envelope Front Pouch */}
                  <div className="absolute inset-0 z-20 pointer-events-none">
                    {/* Left & Right Fold Triangles */}
                    <div className="absolute inset-y-0 left-0 w-1/2 [clip-path:polygon(0_0,100%_50%,0_100%)] bg-gradient-to-r from-pink-300 to-rose-200 border-r border-[#47233e]/20" />
                    <div className="absolute inset-y-0 right-0 w-1/2 [clip-path:polygon(100%_0,0_50%,100%_100%)] bg-gradient-to-l from-pink-300 to-rose-200 border-l border-[#47233e]/20" />
                    {/* Bottom triangle */}
                    <div className="absolute inset-x-0 bottom-0 h-1/2 [clip-path:polygon(0_100%,50%_0,100%_100%)] bg-gradient-to-t from-pink-200 to-rose-100 border-t border-[#47233e]/20" />
                  </div>

                  {/* Envelope Top Flap (3D opening rotation) */}
                  <motion.div
                    animate={
                      envelopeUnfolding
                        ? { rotateX: 180, zIndex: 5 }
                        : { rotateX: 0, zIndex: 25 }
                    }
                    transition={{ duration: 0.6, ease: 'easeInOut' }}
                    style={{ transformOrigin: 'top center' }}
                    className="absolute top-0 inset-x-0 h-1/2 [clip-path:polygon(0_0,50%_100%,100%_0)] bg-gradient-to-b from-rose-300 to-pink-400 border-b-2 border-[#47233e]/40 shadow-md"
                  />

                  {/* Wax Seal Button */}
                  {!envelopeUnfolding && (
                    <motion.button
                      type="button"
                      whileHover={{ scale: 1.15 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={handleOpenEnvelope}
                      className="z-30 w-16 h-16 sm:w-18 sm:h-18 rounded-full bg-gradient-to-br from-rose-600 via-rose-700 to-red-800 text-white flex flex-col items-center justify-center shadow-2xl border-2 border-amber-300/80 cursor-pointer group"
                      title="Tap wax seal to break & open letter"
                    >
                      <Heart className="w-7 h-7 fill-white text-white drop-shadow-sm group-hover:scale-110 transition-transform" />
                      <span className="text-[9px] font-bold tracking-widest text-amber-200 mt-0.5 uppercase">
                        OPEN
                      </span>
                    </motion.button>
                  )}
                </div>
              </div>

              <p className="text-xs text-pink-600 font-semibold mt-2 animate-pulse">
                {envelopeUnfolding ? 'Opening your letter with love... 💖' : 'Tap the wax seal to open your letter! 💌'}
              </p>
            </div>
          </RetroWindow>
        ) : (
          /* Opened Typing Letter (MESSAGE.TXT - TikTok 27s - 36s) */
          <RetroWindow
            key="message-txt"
            title="MESSAGE.TXT"
            badge="PRIVATE & CONFIDENTIAL"
            maxWidth="max-w-lg"
          >
            <div className="flex flex-col">
              {/* Typewriter text parchment */}
              <div className="bg-[#fffef9] rounded-xl border border-pink-200 p-4 sm:p-7 shadow-inner min-h-[280px] sm:min-h-[340px] flex flex-col justify-between relative overflow-hidden">
                <div className="absolute right-4 bottom-4 text-7xl opacity-5 pointer-events-none select-none">
                  💌
                </div>

                {/* Letter Content with Typing Cursor */}
                <div className="font-handwriting text-xl sm:text-2xl text-slate-800 leading-relaxed sm:leading-loose whitespace-pre-wrap">
                  {displayedText}
                  {isTyping && (
                    <span className="inline-block w-2.5 h-6 bg-pink-500 ml-1 animate-pulse align-middle" />
                  )}
                </div>

                {/* Typing Controls bar */}
                <div className="mt-5 sm:mt-6 pt-3 border-t border-pink-100 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
                  <div className="flex items-center gap-2">
                    {!isTyping && (
                      <button
                        type="button"
                        onClick={handleReplayTyping}
                        className="inline-flex items-center gap-1 text-slate-600 hover:text-pink-600 font-semibold py-1.5 px-2.5 rounded-md hover:bg-slate-100 transition-colors cursor-pointer"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        <span>Replay</span>
                      </button>
                    )}
                  </div>

                  <span className="text-[10px] sm:text-[11px] font-retro text-purple-600 font-bold">
                    WITH ALL MY LOVE ❤️
                  </span>
                </div>
              </div>

              {/* Navigation Action: TikTok signature [>>] next step affordance */}
              <div className="mt-4 flex justify-center">
                <button
                  type="button"
                  onClick={onNext}
                  className="w-full sm:w-auto min-h-[46px] px-6 py-3 rounded-xl font-bold text-xs sm:text-sm text-white bg-gradient-to-r from-pink-500 via-rose-500 to-purple-600 retro-button flex items-center justify-center gap-2 cursor-pointer shadow-md"
                  title="Next Chapter"
                >
                  <span>Next: Memories Timeline</span>
                  <span className="font-retro tracking-widest font-extrabold">&gt;&gt;</span>
                </button>
              </div>
            </div>
          </RetroWindow>
        )}
      </AnimatePresence>
    </div>
  );
};
