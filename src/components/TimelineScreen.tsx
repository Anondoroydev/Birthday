import React from 'react';
import { motion } from 'motion/react';
import { TimelineMilestone } from '../types';
import { RetroWindow } from './RetroWindow';

interface TimelineScreenProps {
  timeline: TimelineMilestone[];
  onAddMilestone?: (milestone: TimelineMilestone) => void;
  onNext: () => void;
  onBack: () => void;
  isInviteMode?: boolean;
}

export const TimelineScreen: React.FC<TimelineScreenProps> = ({
  timeline,
  onNext,
}) => {
  return (
    <div className="flex flex-col items-center justify-center min-h-[calc(100dvh-72px)] px-3 sm:px-4 py-3 sm:py-4">
      <RetroWindow title="TIMELINE.EXE" badge={`${timeline.length} MILESTONES`} maxWidth="max-w-xl">
        <div className="flex flex-col">
          {/* Header */}
          <div className="mb-4 pb-2.5 border-b border-pink-100 text-center sm:text-left">
            <h2 className="text-lg sm:text-2xl font-extrabold text-[#47233e] flex items-center justify-center sm:justify-start gap-1.5">
              <span>Our Love Journey</span>
              <span>🌸</span>
            </h2>
            <p className="text-[11px] sm:text-xs text-pink-600 font-medium">
              Milestones and sweet memories that brought us to today
            </p>
          </div>

          {/* Timeline Milestones Path */}
          <div className="relative pl-6 sm:pl-8 space-y-5 sm:space-y-6 max-h-[50dvh] sm:max-h-[380px] overflow-y-auto pr-1.5 sm:pr-2 py-2">
            {/* Vertical timeline spine line */}
            <div className="absolute top-3 bottom-3 left-3 sm:left-4 w-0.5 bg-gradient-to-b from-pink-400 via-purple-300 to-rose-400" />

            {timeline.map((item, idx) => (
              <motion.div
                key={item.id}
                initial={{ opacity: 0, x: -15 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: idx * 0.1 }}
                className="relative flex flex-col group"
              >
                {/* Node circle on spine */}
                <div className="absolute -left-6 sm:-left-8 top-1 w-6 h-6 rounded-full bg-white border-2 border-pink-500 flex items-center justify-center text-xs shadow-xs z-10">
                  <span>{item.emoji}</span>
                </div>

                {/* Milestone Card */}
                <div className="bg-white/95 rounded-xl border border-pink-200/90 p-3.5 sm:p-4 shadow-xs hover:shadow-md transition-shadow">
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <span className="text-[11px] font-bold text-pink-600 uppercase tracking-wider">
                      {item.date}
                    </span>
                    <span className="text-xs text-slate-400">Step {idx + 1}</span>
                  </div>

                  <h3 className="font-bold text-base text-[#47233e] mb-1">
                    {item.title}
                  </h3>

                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed mb-2">
                    {item.description}
                  </p>

                  {item.imageUrl && (
                    <div className="rounded-lg overflow-hidden border border-pink-100 max-h-36 w-full">
                      <img
                        src={item.imageUrl}
                        alt={item.title}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                    </div>
                  )}
                </div>
              </motion.div>
            ))}
          </div>

          {/* Unmistakable Next Step Touch Indicator */}
          <button
            type="button"
            onClick={onNext}
            className="w-full min-h-[46px] mt-4 py-3 px-4 rounded-xl bg-gradient-to-r from-pink-500 to-purple-600 text-white font-bold text-xs sm:text-sm shadow-md hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center justify-center gap-2 cursor-pointer border border-white/40 select-none"
          >
            <span>Next: The Grand Final Surprise 💖 →</span>
          </button>
        </div>
      </RetroWindow>
    </div>
  );
};
