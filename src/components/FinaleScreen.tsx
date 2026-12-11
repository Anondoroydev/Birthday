import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { Heart, Share2, RotateCcw, Check, Star } from 'lucide-react';
import { SurpriseConfig } from '../types';
import { RetroWindow } from './RetroWindow';
import { triggerFireworksShow, triggerHeartRain, triggerConfettiBurst } from '../utils/confetti';
import { buildShareUrl } from '../utils/shareUrl';

interface FinaleScreenProps {
  config: SurpriseConfig;
  onRestart: () => void;
  onOpenCustomize: () => void;
  isInviteMode?: boolean;
  shareId?: string | null;
  needsCloudSync?: boolean;
  isSyncingCloud?: boolean;
  onPublishShareLink?: () => Promise<string | null>;
}

export const FinaleScreen: React.FC<FinaleScreenProps> = ({
  config,
  onRestart,
  onOpenCustomize,
  isInviteMode = false,
  shareId = null,
  needsCloudSync = false,
  isSyncingCloud = false,
  onPublishShareLink,
}) => {
  const [copied, setCopied] = useState(false);
  const [shareNote, setShareNote] = useState<string | null>(null);
  const [activeReasonIdx, setActiveReasonIdx] = useState<number | null>(null);

  // Trigger celebration on entry
  useEffect(() => {
    triggerFireworksShow(4000);
    triggerHeartRain();
  }, []);

  const handleLaunchCelebration = () => {
    triggerFireworksShow(4500);
    triggerHeartRain();
    triggerConfettiBurst();
  };

  const handleShare = async () => {
    setShareNote(null);
    let finalShareId = shareId;

    if (!isInviteMode && needsCloudSync && onPublishShareLink) {
      try {
        finalShareId = await onPublishShareLink();
      } catch {
        setShareNote('Could not save photos right now. Please tap Copy Surprise Link again.');
        return;
      }
    }

    const shareUrl = buildShareUrl(config, undefined, {
      includeInvite: true,
      shareId: finalShareId,
    });
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(shareUrl);
      } else {
        const temp = document.createElement('textarea');
        temp.value = shareUrl;
        temp.style.position = 'fixed';
        temp.style.opacity = '0';
        document.body.appendChild(temp);
        temp.select();
        document.execCommand('copy');
        document.body.removeChild(temp);
      }
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-[calc(100dvh-72px)] px-3 sm:px-4 py-3 sm:py-4">
      <RetroWindow
        title="SURPRISE.EXE"
        badge={`HAPPY ${config.age}TH!`}
        maxWidth="max-w-xl"
      >
        <div className="flex flex-col items-center text-center">
          {/* Glowing Top Crown / Heart */}
          <motion.div
            animate={{ scale: [1, 1.15, 1], rotate: [0, 5, -5, 0] }}
            transition={{ duration: 3, repeat: Infinity }}
            className="w-14 h-14 sm:w-20 sm:h-20 rounded-full bg-gradient-to-tr from-pink-400 via-rose-500 to-purple-500 p-1 flex items-center justify-center shadow-lg border-2 border-white mb-3 sm:mb-4"
          >
            <Heart className="w-7 h-7 sm:w-10 sm:h-10 text-white fill-white" />
          </motion.div>

          <h2 className="text-xl sm:text-3xl font-extrabold text-[#47233e] tracking-tight mb-1.5 sm:mb-2">
            Forever & Always, {config.recipientName}
          </h2>

          <p className="text-[11px] sm:text-sm font-retro text-pink-600 uppercase tracking-widest mb-4">
            Today is all about celebrating you 🎂💖
          </p>

          {/* Emotional Final Letter Message Box */}
          <div className="w-full bg-gradient-to-br from-rose-50 via-pink-50 to-purple-50 rounded-2xl border-2 border-pink-200/90 p-4 sm:p-6 mb-5 sm:mb-6 shadow-inner text-left relative overflow-hidden">
            <p className="font-handwriting text-xl sm:text-3xl text-slate-800 leading-relaxed mb-3 sm:mb-4">
              "{config.finalMessage}"
            </p>
            <div className="text-right">
              <span className="font-handwriting text-lg sm:text-xl text-pink-600 font-bold">
                — {config.senderName} ❤️
              </span>
            </div>
          </div>

          {/* "Reasons Why You're My Favorite Person" Interactive Expanders */}
          <div className="w-full mb-5 sm:mb-6 text-left">
            <h3 className="text-xs sm:text-sm font-bold text-[#47233e] flex items-center gap-1.5 mb-2.5">
              <Heart className="w-4 h-4 text-pink-500 fill-pink-500 shrink-0" />
              <span>Reasons Why You Make Life Special</span>
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {config.reasonsToLove.map((reason, idx) => {
                const isSelected = activeReasonIdx === idx;
                return (
                  <motion.div
                    key={idx}
                    onClick={() => setActiveReasonIdx(isSelected ? null : idx)}
                    whileHover={{ scale: 1.02 }}
                    className={`p-3 rounded-xl border text-xs sm:text-sm transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-pink-500 text-white border-pink-600 shadow-md'
                        : 'bg-white/80 text-slate-700 border-pink-200 hover:border-pink-300 shadow-xs'
                    }`}
                  >
                    <div className="flex items-start gap-2">
                      <span className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0 text-[10px] font-bold ${
                        isSelected ? 'bg-white text-pink-600' : 'bg-pink-100 text-pink-700'
                      }`}>
                        {idx + 1}
                      </span>
                      <p className="leading-snug">{reason}</p>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </div>

          {/* Animated Birthday Wishes Grid */}
          <div className="w-full mb-5 sm:mb-6 text-left">
            <h3 className="text-xs sm:text-sm font-bold text-[#47233e] flex items-center gap-1.5 mb-2.5">
              <Star className="w-4 h-4 text-purple-500 fill-purple-500 shrink-0" />
              <span>My Birthday Wishes For You</span>
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {config.wishes.map((wish) => (
                <div
                  key={wish.id}
                  className="bg-white/90 p-3 rounded-xl border border-purple-100 shadow-xs"
                >
                  <span className="text-lg mb-1 block">{wish.emoji}</span>
                  <h4 className="font-bold text-xs text-slate-800 mb-0.5">
                    {wish.title}
                  </h4>
                  <p className="text-[11px] sm:text-xs text-slate-600 leading-snug">
                    {wish.message}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Celebration Firework Buttons */}
          <div className="w-full flex flex-col gap-2.5 pt-2">
            <button
              type="button"
              onClick={handleLaunchCelebration}
              className="w-full min-h-[46px] py-3 px-5 rounded-xl font-bold text-sm sm:text-base text-white bg-gradient-to-r from-pink-500 via-rose-500 to-purple-600 retro-button flex items-center justify-center gap-2 cursor-pointer shadow-md"
            >
              <span>Launch Fireworks & Hearts!</span>
              <Heart className="w-5 h-5 fill-white shrink-0" />
            </button>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <button
                type="button"
                onClick={handleShare}
                disabled={isSyncingCloud}
                className="min-h-[44px] py-2.5 px-3 rounded-xl text-xs font-semibold bg-white border border-pink-200 text-pink-700 hover:bg-pink-50 transition-colors flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-60"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0" /> : <Share2 className="w-3.5 h-3.5 shrink-0" />}
                <span>
                  {isSyncingCloud
                    ? 'Saving Photos...'
                    : copied
                    ? 'Invite Link Copied!'
                    : 'Copy Surprise Link'}
                </span>
              </button>

              <button
                type="button"
                onClick={onRestart}
                className="min-h-[44px] py-2.5 px-3 rounded-xl text-xs font-semibold bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5 shrink-0" />
                <span>Replay Surprise</span>
              </button>
            </div>

            {shareNote && (
              <p className="text-[11px] text-rose-600 font-medium">{shareNote}</p>
            )}

            {!isInviteMode && (
              <button
                type="button"
                onClick={onOpenCustomize}
                className="text-xs text-purple-600 hover:text-purple-700 font-medium underline mt-1 cursor-pointer"
              >
                Customize names, photos, & letter message
              </button>
            )}

            {/* Developer GitHub Link */}
            <div className="pt-2 border-t border-pink-100 mt-2 flex justify-center">
              <a
                href="https://github.com/Anondoroydev"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-[11px] text-slate-500 hover:text-pink-600 transition-colors"
              >
                <span>Created with love by</span>
                <span className="font-bold text-slate-700 hover:text-pink-600 flex items-center gap-1">
                  <svg className="w-3 h-3 fill-current inline-block" viewBox="0 0 24 24">
                    <path fillRule="evenodd" clipRule="evenodd" d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z" />
                  </svg>
                  Anondoroydev
                </span>
              </a>
            </div>
          </div>
        </div>
      </RetroWindow>
    </div>
  );
};
