import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ArrowRight, RotateCcw, Lock } from 'lucide-react';
import { SurpriseConfig } from '../types';
import { RetroWindow } from './RetroWindow';
import { triggerConfettiBurst, triggerHeartRain, triggerFireworksShow } from '../utils/confetti';
import { romanticAudio } from '../utils/audioManager';
import artisanCakeImg from '../assets/images/artisan_birthday_cake_1797008292756.jpg';
import artisanSliceImg from '../assets/images/artisan_cake_slice_1797008290529.jpg';
import cakeSliceBite1Img from '../assets/images/cake_slice_bite_one_1797009152957.jpg';
import cakeSliceBite2Img from '../assets/images/cake_slice_bite_two_1797009152838.jpg';
import cakeSliceEatenImg from '../assets/images/cake_slice_eaten_plate_1797009154006.jpg';

const SLICE_BITE_IMAGES = [
  artisanSliceImg,
  cakeSliceBite1Img,
  cakeSliceBite2Img,
  cakeSliceEatenImg,
];

const BITE_REACTIONS = [
  '',
  'Mmm, so sweet! 🍓',
  'So delicious! One last bite 😋',
  'All finished! Yummy 💖',
];

interface CakeScreenProps {
  config: SurpriseConfig;
  onNext: () => void;
}

export const CakeScreen: React.FC<CakeScreenProps> = ({ config, onNext }) => {
  const [phase, setPhase] = useState<'candles' | 'cut' | 'eat'>('candles');
  const [candlesLit, setCandlesLit] = useState<boolean[]>([true, true, true]);
  const [cutProgress, setCutProgress] = useState(0); // 0 to 100
  const [isDraggingKnife, setIsDraggingKnife] = useState(false);
  const [isSplit, setIsSplit] = useState(false);
  const [isAutoCutting, setIsAutoCutting] = useState(false);
  const [bitesTaken, setBitesTaken] = useState(0); // 0 to 3
  const [bitePulse, setBitePulse] = useState(0);
  const [lockedShake, setLockedShake] = useState(false);
  const [lockedNotice, setLockedNotice] = useState<string | null>(null);

  const cakeStageRef = useRef<HTMLDivElement>(null);
  const dragStartYRef = useRef<number | null>(null);
  const didDragMoveRef = useRef(false);

  const litCount = candlesLit.filter(Boolean).length;
  const canProceed = phase === 'eat' && bitesTaken >= 3; // Locked until candles blown, cake cut, AND slice eaten

  const triggerLockedHint = (msg: string) => {
    setLockedNotice(msg);
    setLockedShake(true);
    setTimeout(() => setLockedShake(false), 450);
    setTimeout(() => setLockedNotice(null), 2400);
  };

  const blowOutCandle = (index: number) => {
    if (phase !== 'candles' || !candlesLit[index]) return;
    const next = [...candlesLit];
    next[index] = false;
    setCandlesLit(next);
    setLockedNotice(null);
    romanticAudio.playCandlePuff();

    if (next.every((c) => !c)) {
      triggerConfettiBurst();
      triggerHeartRain();
      setTimeout(() => {
        setPhase('cut');
      }, 950);
    }
  };

  const finishSlice = () => {
    if (isSplit) return;
    setCutProgress(100);
    setIsDraggingKnife(false);
    setIsAutoCutting(false);
    setIsSplit(true);
    romanticAudio.playKnifeCut();
    triggerConfettiBurst();

    setTimeout(() => {
      setPhase('eat');
    }, 950);
  };

  const runAutoSlice = () => {
    if (isAutoCutting || isSplit) return;
    setIsAutoCutting(true);
    romanticAudio.playKnifeCut();

    let current = cutProgress;
    const stepTimer = setInterval(() => {
      current += 8;
      if (current >= 100) {
        clearInterval(stepTimer);
        finishSlice();
      } else {
        setCutProgress(current);
      }
    }, 30);
  };

  // Pointer/Touch swipe-down handlers for cutting with your own hand/finger
  const handleCutPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (phase !== 'cut' || isSplit || isAutoCutting) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    setIsDraggingKnife(true);
    dragStartYRef.current = e.clientY;
    didDragMoveRef.current = false;
  };

  const handleCutPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDraggingKnife || phase !== 'cut' || isSplit || !cakeStageRef.current) return;
    const rect = cakeStageRef.current.getBoundingClientRect();
    const startY = dragStartYRef.current ?? rect.top;
    if (Math.abs(e.clientY - startY) > 10) {
      didDragMoveRef.current = true;
    }

    // Map vertical finger position across cake body (22% to 78% of stage height) to 0-100%
    const sliceTop = rect.top + rect.height * 0.2;
    const sliceBottom = rect.top + rect.height * 0.78;
    const pct = Math.max(0, Math.min(100, ((e.clientY - sliceTop) / (sliceBottom - sliceTop)) * 100));

    if (pct > cutProgress) {
      setCutProgress(pct);
    }
    if (pct >= 92) {
      finishSlice();
    }
  };

  const handleCutPointerUp = () => {
    if (!isDraggingKnife) return;
    setIsDraggingKnife(false);
    // If user simply tapped or swiped past halfway, smoothly complete the slice
    if (!didDragMoveRef.current || cutProgress >= 45) {
      runAutoSlice();
    } else {
      setCutProgress(0);
    }
  };

  const handleTakeBite = () => {
    if (bitesTaken >= 3) return;
    const nextBite = bitesTaken + 1;
    setBitesTaken(nextBite);
    setBitePulse((p) => p + 1);
    setLockedNotice(null);
    romanticAudio.playBiteSound();
    triggerHeartRain();

    if (nextBite === 3) {
      triggerFireworksShow(2800);
    }
  };

  const handleAttemptNext = () => {
    if (phase === 'candles') {
      triggerLockedHint(
        litCount === 1
          ? 'Blow out the last candle first!'
          : `Blow out all ${litCount} candles first!`
      );
      return;
    }
    if (phase === 'cut') {
      triggerLockedHint('Swipe down on the cake to cut it first!');
      return;
    }
    if (phase === 'eat' && bitesTaken < 3) {
      const remaining = 3 - bitesTaken;
      triggerLockedHint(
        remaining === 1
          ? 'Take the last bite of cake first!'
          : `Eat the cake slice first (${remaining} bites left)!`
      );
      return;
    }
    onNext();
  };

  const handleReset = () => {
    setCandlesLit([true, true, true]);
    setCutProgress(0);
    setIsDraggingKnife(false);
    setIsSplit(false);
    setIsAutoCutting(false);
    setBitesTaken(0);
    setLockedNotice(null);
    setPhase('candles');
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-[calc(100dvh-72px)] px-3 sm:px-4 py-3 select-none">
      <RetroWindow
        title="CAKE.EXE"
        badge={
          phase === 'candles'
            ? `${litCount} CANDLES LIT`
            : phase === 'cut'
            ? 'SWIPE TO CUT'
            : 'ENJOY YOUR SLICE'
        }
        maxWidth="max-w-md"
      >
        <div className="flex flex-col items-center text-center">
          {/* Header */}
          <div className="mb-2.5">
            <h2 className="text-xl sm:text-2xl font-extrabold text-[#47233e] tracking-tight leading-snug mb-1">
              {config.cakeMessage}
            </h2>
            <p className="text-xs sm:text-sm text-pink-600 font-semibold min-h-[20px]">
              {phase === 'candles' &&
                `Tap each candle flame on the cake to blow it out (${litCount} left)`}
              {phase === 'cut' &&
                (isSplit
                  ? 'Perfect slice! Serving your cake...'
                  : 'Drag your finger straight down across the cake to cut it')}
              {phase === 'eat' &&
                (bitesTaken < 3
                  ? `Tap the cake slice to take a bite (${bitesTaken}/3)`
                  : 'Delicious! Every bite made with love')}
            </p>
          </div>

          {/* Interactive Cake / Slice Stage */}
          <div
            ref={cakeStageRef}
            onPointerDown={handleCutPointerDown}
            onPointerMove={handleCutPointerMove}
            onPointerUp={handleCutPointerUp}
            onPointerCancel={handleCutPointerUp}
            className={`relative w-full max-w-[300px] sm:max-w-[330px] aspect-square my-1 rounded-2xl overflow-hidden border-2 border-pink-200/90 shadow-inner bg-[#fbf5f3] ${
              phase === 'cut' ? 'touch-none cursor-ns-resize' : ''
            }`}
          >
            <AnimatePresence mode="wait">
              {phase !== 'eat' ? (
                <motion.div
                  key="real-cake-stage"
                  initial={{ opacity: 0, scale: 0.96 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.94 }}
                  transition={{ duration: 0.35 }}
                  className="relative w-full h-full"
                >
                  {/* Split-ready realistic bakery cake photo (Left half & Right half) */}
                  <motion.div
                    animate={isSplit ? { x: -10, rotate: -1.2 } : { x: 0, rotate: 0 }}
                    transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
                    className="absolute inset-0"
                    style={{ clipPath: 'inset(0 50% 0 0)' }}
                  >
                    <img
                      src={artisanCakeImg}
                      alt="Realistic pink and white strawberry birthday cake left side"
                      referrerPolicy="no-referrer"
                      draggable={false}
                      className="w-full h-full object-cover pointer-events-none"
                    />
                  </motion.div>

                  <motion.div
                    animate={isSplit ? { x: 10, rotate: 1.2 } : { x: 0, rotate: 0 }}
                    transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
                    className="absolute inset-0"
                    style={{ clipPath: 'inset(0 0 0 50%)' }}
                  >
                    <img
                      src={artisanCakeImg}
                      alt="Realistic pink and white strawberry birthday cake right side"
                      referrerPolicy="no-referrer"
                      draggable={false}
                      className="w-full h-full object-cover pointer-events-none"
                    />
                  </motion.div>

                  {/* Soft warm candlelight ambient overlay while candles are lit */}
                  {phase === 'candles' && litCount > 0 && (
                    <div
                      className="absolute inset-0 pointer-events-none transition-opacity duration-500"
                      style={{
                        background:
                          'radial-gradient(circle at 50% 22%, rgba(254, 240, 138, 0.28) 0%, rgba(251, 146, 60, 0.08) 38%, transparent 70%)',
                        opacity: litCount / 3,
                      }}
                    />
                  )}

                  {/* 3 Interactive Realistic Candles seated naturally on top of the cake */}
                  {phase === 'candles' && (
                    <div className="absolute top-[5%] left-0 right-0 flex justify-center items-end gap-6 sm:gap-7 z-20">
                      {candlesLit.map((isLit, idx) => (
                        <button
                          key={idx}
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            blowOutCandle(idx);
                          }}
                          className="group relative flex flex-col items-center px-2 py-1 -mx-1 cursor-pointer focus:outline-none"
                          aria-label={isLit ? `Blow out candle ${idx + 1}` : `Candle ${idx + 1} blown out`}
                        >
                          {/* Flame or rising smoke */}
                          <div className="h-10 w-8 flex items-end justify-center relative">
                            <AnimatePresence>
                              {isLit ? (
                                <motion.div
                                  initial={{ scale: 0.4, opacity: 0 }}
                                  animate={{ scale: 1, opacity: 1 }}
                                  exit={{ scale: 0.2, opacity: 0, y: -12 }}
                                  className="flame-animation relative flex items-center justify-center"
                                >
                                  {/* Warm halo */}
                                  <div className="absolute w-9 h-9 rounded-full bg-amber-300/45 blur-md -bottom-1" />
                                  <svg viewBox="0 0 24 38" className="w-5 h-9 drop-shadow-md relative z-10">
                                    <defs>
                                      <radialGradient id={`studioFlame-${idx}`} cx="50%" cy="68%" r="48%">
                                        <stop offset="0%" stopColor="#ffffff" />
                                        <stop offset="32%" stopColor="#fef08a" />
                                        <stop offset="68%" stopColor="#fb923c" />
                                        <stop offset="100%" stopColor="#ef4444" stopOpacity="0.9" />
                                      </radialGradient>
                                    </defs>
                                    <path
                                      d="M12 2 C7.5 11 4.5 17 4.5 24.5 A7.5 7.5 0 0 0 19.5 24.5 C19.5 17 16.5 11 12 2 Z"
                                      fill={`url(#studioFlame-${idx})`}
                                    />
                                  </svg>
                                </motion.div>
                              ) : (
                                <motion.div
                                  initial={{ opacity: 0, y: 4 }}
                                  animate={{ opacity: [0, 0.75, 0], y: -26, x: [-3, 4, -2] }}
                                  transition={{ duration: 1.3, ease: 'easeOut' }}
                                  className="flex flex-col items-center pointer-events-none"
                                >
                                  <span className="w-2 h-2 rounded-full bg-slate-400/70 blur-[2px]" />
                                  <span className="w-2.5 h-2.5 rounded-full bg-slate-300/60 blur-[3px] mt-1" />
                                </motion.div>
                              )}
                            </AnimatePresence>
                          </div>

                          {/* Slim Wick */}
                          <div className="w-[2px] h-1.5 bg-slate-800 rounded-full -mb-[1px]" />

                          {/* Pastel Striped Wax Candle Body */}
                          <div
                            className={`w-3 sm:w-3.5 h-11 sm:h-12 rounded-t-sm shadow-md border border-white/60 relative overflow-hidden transition-transform group-hover:scale-105 ${
                              idx === 1
                                ? 'bg-gradient-to-r from-rose-300 via-pink-200 to-rose-400'
                                : 'bg-gradient-to-r from-pink-200 via-white to-pink-300'
                            }`}
                          >
                            <div className="absolute inset-0 opacity-45 bg-[repeating-linear-gradient(135deg,transparent,transparent_4px,#ec4899_4px,#ec4899_7px)]" />
                          </div>
                        </button>
                      ))}
                    </div>
                  )}

                  {/* Interactive Finger/Hand Swipe-to-Cut Guide & Sleek Patisserie Knife */}
                  {phase === 'cut' && (
                    <div className="absolute inset-0 z-30 pointer-events-none flex flex-col items-center">
                      {/* Dotted vertical cut track on cake */}
                      <div className="absolute top-[22%] bottom-[24%] left-1/2 -translate-x-1/2 w-[3px] border-l-2 border-dashed border-white/90 drop-shadow-[0_1px_3px_rgba(0,0,0,0.45)]" />

                      {/* Glowing cut trail that fills as user drags down */}
                      {cutProgress > 0 && (
                        <div
                          className="absolute top-[22%] left-1/2 -translate-x-1/2 w-[3px] bg-gradient-to-b from-pink-400 via-rose-500 to-white rounded-full shadow-[0_0_10px_rgba(244,63,94,0.85)]"
                          style={{ height: `${cutProgress * 0.54}%` }}
                        />
                      )}

                      {/* Realistic Sleek Silver Cake Knife gliding along finger swipe */}
                      <motion.div
                        animate={
                          !isDraggingKnife && !isAutoCutting && !isSplit && cutProgress === 0
                            ? { y: [0, 14, 0] }
                            : { y: 0 }
                        }
                        transition={{ duration: 1.5, repeat: Infinity, ease: 'easeInOut' }}
                        className="absolute left-1/2 z-40"
                        style={{
                          top: `${16 + cutProgress * 0.52}%`,
                          transform: 'translate(-22%, -50%)',
                        }}
                      >
                        <svg
                          viewBox="0 0 140 46"
                          className="w-28 sm:w-32 h-10 drop-shadow-[0_6px_10px_rgba(0,0,0,0.32)]"
                        >
                          <defs>
                            <linearGradient id="steelBlade" x1="0%" y1="0%" x2="0%" y2="100%">
                              <stop offset="0%" stopColor="#f8fafc" />
                              <stop offset="45%" stopColor="#e2e8f0" />
                              <stop offset="100%" stopColor="#94a3b8" />
                            </linearGradient>
                            <linearGradient id="goldHandle" x1="0%" y1="0%" x2="100%" y2="100%">
                              <stop offset="0%" stopColor="#fdf2f8" />
                              <stop offset="50%" stopColor="#fbcfe8" />
                              <stop offset="100%" stopColor="#db2777" />
                            </linearGradient>
                          </defs>
                          {/* Polished steel cake blade pointing left into the seam */}
                          <path
                            d="M 8 24 C 14 14, 34 12, 84 14 L 84 28 L 16 28 C 11 28, 7 26, 8 24 Z"
                            fill="url(#steelBlade)"
                            stroke="#64748b"
                            strokeWidth="1"
                          />
                          {/* Specular blade highlight */}
                          <path d="M 18 18 L 80 17" stroke="#ffffff" strokeWidth="1.8" strokeLinecap="round" opacity="0.85" />
                          {/* Gold bolster ring */}
                          <rect x="83" y="13" width="6" height="16" rx="1.5" fill="#fbbf24" stroke="#b45309" strokeWidth="0.8" />
                          {/* Pearl-pink ergonomic cake knife handle */}
                          <rect x="89" y="14" width="44" height="14" rx="7" fill="url(#goldHandle)" stroke="#9d174d" strokeWidth="1.2" />
                          <circle cx="101" cy="21" r="1.6" fill="#fef08a" />
                          <circle cx="120" cy="21" r="1.6" fill="#fef08a" />
                        </svg>
                      </motion.div>

                      {/* Clean floating instruction pill at bottom of cake */}
                      {!isSplit && (
                        <div className="absolute bottom-3 px-3.5 py-1.5 rounded-full bg-[#47233e]/85 backdrop-blur-xs text-white text-[11px] font-semibold shadow-lg">
                          Swipe down with your finger (or tap) to cut
                        </div>
                      )}
                    </div>
                  )}
                </motion.div>
              ) : (
                /* Realistic Plated Cake Slice Eating Stage with Progressive Bitten Photos */
                <motion.div
                  key="real-slice-stage"
                  initial={{ opacity: 0, scale: 0.92 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
                  onClick={handleTakeBite}
                  className={`relative w-full h-full overflow-hidden ${
                    bitesTaken < 3 ? 'cursor-pointer active:scale-[0.985] transition-transform' : 'cursor-default'
                  }`}
                  title={bitesTaken < 3 ? 'Tap the cake slice to take a bite' : 'Plate finished!'}
                >
                  {/* Stack all 4 real progressive bite photos for zero-flicker instant bite feedback */}
                  {SLICE_BITE_IMAGES.map((imgSrc, stageIdx) => (
                    <img
                      key={stageIdx}
                      src={imgSrc}
                      alt={
                        stageIdx === 0
                          ? 'Full strawberry vanilla birthday cake slice on porcelain plate'
                          : stageIdx === 1
                          ? 'Birthday cake slice with first bite taken and crumbs on plate'
                          : stageIdx === 2
                          ? 'Birthday cake slice mostly eaten with crumbs on plate'
                          : 'Empty porcelain plate with cake crumbs and resting fork after finishing cake'
                      }
                      referrerPolicy="no-referrer"
                      draggable={false}
                      className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-200 pointer-events-none ${
                        bitesTaken === stageIdx ? 'opacity-100' : 'opacity-0'
                      }`}
                    />
                  ))}

                  {/* Animated chomp crumbs burst on each bite */}
                  <AnimatePresence>
                    {bitePulse > 0 && (
                      <motion.div
                        key={`chomp-fx-${bitePulse}`}
                        initial={{ opacity: 1 }}
                        animate={{ opacity: 0 }}
                        transition={{ duration: 0.65, ease: 'easeOut' }}
                        className="absolute inset-0 pointer-events-none z-20 flex items-center justify-center"
                      >
                        {[
                          { dx: -42, dy: -36, color: '#f9a8d4', size: 8 },
                          { dx: 38, dy: -40, color: '#fde68a', size: 7 },
                          { dx: -30, dy: 28, color: '#fde68a', size: 6 },
                          { dx: 46, dy: 18, color: '#f472b6', size: 8 },
                          { dx: 0, dy: -48, color: '#fff1f2', size: 7 },
                          { dx: -16, dy: -22, color: '#fb7185', size: 6 },
                        ].map((crumb, cIdx) => (
                          <motion.span
                            key={cIdx}
                            initial={{ x: 0, y: 0, scale: 1.2, opacity: 1 }}
                            animate={{ x: crumb.dx, y: crumb.dy, scale: 0.3, opacity: 0 }}
                            transition={{ duration: 0.55, ease: 'easeOut' }}
                            style={{
                              width: crumb.size,
                              height: crumb.size,
                              backgroundColor: crumb.color,
                            }}
                            className="absolute rounded-full shadow-xs"
                          />
                        ))}
                        <motion.span
                          initial={{ y: 6, scale: 0.7, opacity: 0 }}
                          animate={{ y: -26, scale: 1.15, opacity: [0, 1, 0] }}
                          transition={{ duration: 0.6 }}
                          className="font-handwriting text-2xl font-extrabold text-rose-600 drop-shadow-[0_2px_4px_rgba(255,255,255,0.95)]"
                        >
                          {bitesTaken === 3 ? 'Yum!! 💖' : 'Chomp! 🍰'}
                        </motion.span>
                      </motion.div>
                    )}
                  </AnimatePresence>

                  {/* Reaction pill at top after each bite */}
                  <AnimatePresence mode="wait">
                    {bitesTaken > 0 && (
                      <motion.div
                        key={`reaction-${bitesTaken}`}
                        initial={{ y: -8, opacity: 0, scale: 0.92 }}
                        animate={{ y: 0, opacity: 1, scale: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.25 }}
                        className="absolute top-3 left-1/2 -translate-x-1/2 bg-white/95 text-pink-700 border border-pink-200 px-3.5 py-1 rounded-full shadow-md font-handwriting text-lg font-bold whitespace-nowrap z-20"
                      >
                        {BITE_REACTIONS[bitesTaken]}
                      </motion.div>
                    )}
                  </AnimatePresence>

                  {/* Bite progress bar & prompt overlay at bottom */}
                  <div className="absolute bottom-3 left-1/2 -translate-x-1/2 bg-[#47233e]/88 backdrop-blur-xs text-white px-3.5 py-1.5 rounded-full text-[11px] font-semibold flex items-center gap-2 shadow-lg whitespace-nowrap z-20">
                    {bitesTaken < 3 ? (
                      <>
                        <span>Tap cake to take a bite ({bitesTaken}/3)</span>
                        <span className="flex items-center gap-1">
                          {[0, 1, 2].map((dot) => (
                            <span
                              key={dot}
                              className={`w-2 h-2 rounded-full transition-colors ${
                                dot < bitesTaken ? 'bg-pink-400' : 'bg-white/35'
                              }`}
                            />
                          ))}
                        </span>
                      </>
                    ) : (
                      <span>Plate clean! Your birthday wish is sealed 💖</span>
                    )}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Inline locked reminder message if user clicks Next before blowing candles / cutting */}
          <div className="min-h-[20px] mt-1.5">
            <AnimatePresence>
              {lockedNotice && (
                <motion.p
                  initial={{ opacity: 0, y: -4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className="text-xs font-bold text-rose-600"
                >
                  {lockedNotice}
                </motion.p>
              )}
            </AnimatePresence>
          </div>

          {/* Bottom Controls: Reset + Strictly Locked/Unlocked Next Step */}
          <div className="w-full mt-2 pt-2.5 border-t border-pink-100 flex items-center justify-between gap-2.5">
            <button
              type="button"
              onClick={handleReset}
              className="min-h-[40px] py-2 px-3 rounded-xl border border-pink-200 bg-white text-slate-600 hover:text-pink-600 text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer shrink-0"
              title="Reset cake"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset</span>
            </button>

            <motion.button
              type="button"
              animate={lockedShake ? { x: [-6, 6, -5, 5, 0] } : { x: 0 }}
              transition={{ duration: 0.35 }}
              onClick={handleAttemptNext}
              aria-disabled={!canProceed}
              className={`min-h-[42px] flex-1 flex items-center justify-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer ${
                canProceed
                  ? 'bg-gradient-to-r from-pink-500 to-purple-600 text-white shadow-md hover:scale-[1.02] active:scale-[0.98] border border-white/40'
                  : 'bg-slate-200/90 text-slate-500 border border-slate-300/80'
              }`}
            >
              {!canProceed && <Lock className="w-3.5 h-3.5 shrink-0" />}
              <span className="truncate">
                {phase === 'candles'
                  ? `Blow ${litCount} Candle${litCount > 1 ? 's' : ''} First`
                  : phase === 'cut'
                  ? 'Cut the Cake First'
                  : bitesTaken < 3
                  ? `Eat Cake (${bitesTaken}/3 Bites)`
                  : 'Next: Our Memories'}
              </span>
              {canProceed && <ArrowRight className="w-4 h-4 shrink-0" />}
            </motion.button>
          </div>
        </div>
      </RetroWindow>
    </div>
  );
};
