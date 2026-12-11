import React from 'react';
import { StepType, SurpriseConfig } from '../types';
import { AudioPlayerControl } from './AudioPlayerControl';
import { Heart, SlidersHorizontal } from 'lucide-react';

interface NavigationToolbarProps {
  currentStep: StepType;
  onSelectStep: (step: StepType) => void;
  config: SurpriseConfig;
  onOpenCustomize: () => void;
  onAudioUpload: (file: File) => void;
  isInviteMode?: boolean;
}

const STEPS: { id: StepType; label: string }[] = [
  { id: 'qr', label: 'Secret QR' },
  { id: 'welcome', label: 'Surprise' },
  { id: 'intro', label: 'Celebration' },
  { id: 'cake', label: 'Cake & Wish' },
  { id: 'gallery', label: 'Memories' },
  { id: 'letter', label: 'Letter' },
  { id: 'timeline', label: 'Journey' },
  { id: 'finale', label: 'Wishes' },
];

export const NavigationToolbar: React.FC<NavigationToolbarProps> = ({
  currentStep,
  onSelectStep,
  config,
  onOpenCustomize,
  onAudioUpload,
  isInviteMode = false,
}) => {
  const currentStepIdx = STEPS.findIndex((s) => s.id === currentStep);
  const currentStepInfo = STEPS[currentStepIdx] || STEPS[0];

  return (
    <header className="sticky top-0 z-40 w-full bg-white/75 backdrop-blur-md border-b border-pink-200/60 px-3 sm:px-6 py-2 transition-all">
      <div className="max-w-4xl mx-auto flex items-center justify-between gap-2">
        {/* Left: Brand + Step indicator (never wraps or overflows on 360px phones) */}
        <div className="flex items-center gap-2 min-w-0 select-none">
          <button
            type="button"
            onClick={() => onSelectStep('qr')}
            className="flex items-center gap-2 text-left group cursor-pointer min-w-0"
            title="Back to QR Card"
          >
            <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-pink-500 to-purple-500 flex items-center justify-center text-white shadow-xs group-hover:scale-105 transition-transform shrink-0">
              <Heart className="w-4 h-4 fill-white" />
            </div>
            <div className="flex flex-col min-w-0">
              <span className="font-extrabold text-xs sm:text-sm text-[#47233e] leading-tight truncate max-w-[140px] sm:max-w-[220px]">
                {config.recipientName}'s Birthday
              </span>
              <div className="flex items-center gap-1 text-[10px] sm:text-[11px] text-pink-600 font-medium whitespace-nowrap">
                <span>
                  {currentStepIdx + 1}/{STEPS.length}
                </span>
                <span aria-hidden="true">·</span>
                <span className="truncate max-w-[95px] sm:max-w-none">{currentStepInfo.label}</span>
              </div>
            </div>
          </button>

          {/* Subtle progress dots on tablet/desktop (display-only, no skipping ahead) */}
          <div className="hidden md:flex items-center gap-1.5 ml-2" aria-hidden="true">
            {STEPS.map((s, idx) => (
              <span
                key={s.id}
                className={`transition-all rounded-full ${
                  currentStep === s.id
                    ? 'w-5 h-1.5 bg-pink-500'
                    : idx < currentStepIdx
                    ? 'w-1.5 h-1.5 bg-pink-300'
                    : 'w-1.5 h-1.5 bg-slate-200'
                }`}
              />
            ))}
          </div>
        </div>

        {/* Right: Compact Audio + Customize (hidden in invite link mode) */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          <AudioPlayerControl
            customAudioName={config.customAudioName}
            onAudioUpload={onAudioUpload}
            allowUpload={!isInviteMode}
          />

          {!isInviteMode && (
            <button
              type="button"
              onClick={onOpenCustomize}
              className="w-9 h-9 rounded-full bg-white/90 hover:bg-pink-100 border border-pink-200 text-pink-700 flex items-center justify-center transition-colors cursor-pointer shadow-xs shrink-0"
              title="Customize Name, Photos, Letter & Music"
              aria-label="Customize"
            >
              <SlidersHorizontal className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>
    </header>
  );
};
