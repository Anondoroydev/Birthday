import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ChevronLeft, ChevronRight, Maximize2, X } from 'lucide-react';
import { PhotoItem } from '../types';
import { RetroWindow } from './RetroWindow';

interface GalleryScreenProps {
  photos: PhotoItem[];
  onAddPhoto?: (newPhoto: PhotoItem) => void;
  onNext: () => void;
  onBack: () => void;
  isInviteMode?: boolean;
}

export const GalleryScreen: React.FC<GalleryScreenProps> = ({
  photos,
  onNext,
}) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedPhoto, setSelectedPhoto] = useState<PhotoItem | null>(null);
  const [viewMode, setViewMode] = useState<'polaroid' | 'grid'>('polaroid');

  const handlePrev = () => {
    setCurrentIndex((prev) => (prev === 0 ? photos.length - 1 : prev - 1));
  };

  const handleNext = () => {
    setCurrentIndex((prev) => (prev === photos.length - 1 ? 0 : prev + 1));
  };

  const activePhoto = photos[currentIndex] || photos[0];

  return (
    <div className="flex flex-col items-center justify-center min-h-[calc(100dvh-72px)] px-3 sm:px-4 py-3 sm:py-4">
      <RetroWindow title="GALLERY.EXE" badge={`${photos.length} PHOTOS`} maxWidth="max-w-xl">
        <div className="flex flex-col items-center">
          {/* Header */}
          <div className="text-center mb-3.5 sm:mb-4">
            <h2 className="text-lg sm:text-2xl font-extrabold text-[#47233e] flex items-center justify-center gap-1.5">
              <span>Our Memories</span>
              <span>🍓</span>
            </h2>
            <p className="text-[11px] sm:text-xs text-pink-600 font-medium">
              Swipe through some of our most beautiful moments together
            </p>
          </div>

          {/* Toggle between Polaroid Slider and Mini Grid */}
          <div className="flex flex-wrap items-center justify-center gap-1.5 sm:gap-2 mb-4 bg-pink-100/70 p-1.5 rounded-xl border border-pink-200 w-full sm:w-auto">
            <button
              type="button"
              onClick={() => setViewMode('polaroid')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-all cursor-pointer ${
                viewMode === 'polaroid'
                  ? 'bg-white text-pink-700 shadow-xs'
                  : 'text-slate-600 hover:text-pink-600'
              }`}
            >
              Polaroid
            </button>
            <button
              type="button"
              onClick={() => setViewMode('grid')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-all cursor-pointer ${
                viewMode === 'grid'
                  ? 'bg-white text-pink-700 shadow-xs'
                  : 'text-slate-600 hover:text-pink-600'
              }`}
            >
              All ({photos.length})
            </button>
          </div>

          {/* Main Polaroid View */}
          {viewMode === 'polaroid' && activePhoto ? (
            <div className="relative w-full flex flex-col items-center">
              {/* Polaroid Frame */}
              <motion.div
                key={activePhoto.id}
                initial={{ opacity: 0, scale: 0.92, rotate: (activePhoto.rotation || 0) * 1.5 }}
                animate={{ opacity: 1, scale: 1, rotate: activePhoto.rotation || 0 }}
                exit={{ opacity: 0, scale: 0.92 }}
                transition={{ duration: 0.3 }}
                className="bg-white p-3 sm:p-4 pb-6 sm:pb-8 rounded-lg shadow-xl border-2 border-slate-200/80 max-w-xs sm:max-w-sm w-full cursor-pointer hover:shadow-2xl transition-shadow relative group"
                onClick={() => setSelectedPhoto(activePhoto)}
              >
                {/* Washi tape on top of polaroid */}
                <div className="absolute -top-3 left-1/2 -translate-x-1/2 w-20 h-5 bg-pink-200/80 backdrop-blur-xs border border-pink-300/60 rounded-xs rotate-1 shadow-xs pointer-events-none" />

                {/* Photo frame */}
                <div className="relative aspect-4/3 sm:aspect-4/3 w-full rounded-md overflow-hidden bg-slate-100 border border-slate-200">
                  <img
                    src={activePhoto.url}
                    alt={activePhoto.caption}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <div className="absolute top-2 right-2 bg-black/50 text-white p-1 rounded-md opacity-0 group-hover:opacity-100 transition-opacity">
                    <Maximize2 className="w-3.5 h-3.5" />
                  </div>
                </div>

                {/* Handwritten Caption */}
                <div className="mt-3 text-center px-2">
                  <p className="font-handwriting text-xl sm:text-2xl text-slate-800 leading-tight">
                    {activePhoto.caption}
                  </p>
                  {activePhoto.date && (
                    <p className="text-[11px] text-pink-500 font-medium mt-1">
                      {activePhoto.date}
                    </p>
                  )}
                </div>
              </motion.div>

              {/* Slider Controls */}
              <div className="flex items-center gap-4 mt-4 sm:mt-5">
                <button
                  type="button"
                  onClick={handlePrev}
                  className="w-10 h-10 rounded-full bg-white border border-[#47233e] text-[#47233e] flex items-center justify-center hover:bg-pink-100 active:scale-95 transition-all shadow-xs cursor-pointer"
                  title="Previous Photo"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>

                {/* Dots indicator */}
                <div className="flex items-center gap-1.5 flex-wrap justify-center max-w-[160px]">
                  {photos.map((_, i) => (
                    <button
                      key={i}
                      type="button"
                      onClick={() => setCurrentIndex(i)}
                      className={`h-2 rounded-full transition-all ${
                        currentIndex === i
                          ? 'w-6 bg-pink-500'
                          : 'w-2 bg-pink-200 hover:bg-pink-300'
                      }`}
                      aria-label={`Go to photo ${i + 1}`}
                    />
                  ))}
                </div>

                <button
                  type="button"
                  onClick={handleNext}
                  className="w-10 h-10 rounded-full bg-white border border-[#47233e] text-[#47233e] flex items-center justify-center hover:bg-pink-100 active:scale-95 transition-all shadow-xs cursor-pointer"
                  title="Next Photo"
                >
                  <ChevronRight className="w-5 h-5" />
                </button>
              </div>
            </div>
          ) : (
            /* Grid View */
            <div className="w-full">
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 max-h-72 overflow-y-auto p-1">
                {photos.map((p, idx) => (
                  <div
                    key={p.id}
                    onClick={() => {
                      setCurrentIndex(idx);
                      setSelectedPhoto(p);
                    }}
                    className="bg-white p-2 rounded-lg border border-pink-200 shadow-xs hover:shadow-md cursor-pointer group transition-all"
                  >
                    <div className="aspect-square rounded-md overflow-hidden bg-slate-100 mb-1.5">
                      <img
                        src={p.url}
                        alt={p.caption}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                      />
                    </div>
                    <p className="font-handwriting text-sm text-slate-800 truncate">
                      {p.caption}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Unmistakable Next Step Touch Indicator */}
          <button
            type="button"
            onClick={onNext}
            className="w-full min-h-[46px] mt-4 py-3 px-4 rounded-xl bg-gradient-to-r from-pink-500 to-purple-600 text-white font-bold text-xs sm:text-sm shadow-md hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center justify-center gap-2 cursor-pointer border border-white/40 select-none"
          >
            <span>Next: Read Your Special Letter 💌 →</span>
          </button>
        </div>
      </RetroWindow>

      {/* Lightbox Modal */}
      <AnimatePresence>
        {selectedPhoto && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelectedPhoto(null)}
            className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ scale: 0.9 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0.9 }}
              onClick={(e) => e.stopPropagation()}
              className="relative max-w-lg w-full bg-white rounded-2xl overflow-hidden p-3 border-2 border-pink-300 shadow-2xl"
            >
              <button
                type="button"
                onClick={() => setSelectedPhoto(null)}
                className="absolute top-4 right-4 z-10 w-8 h-8 rounded-full bg-black/60 text-white flex items-center justify-center hover:bg-black transition-colors"
              >
                <X className="w-4 h-4" />
              </button>

              <div className="w-full rounded-xl overflow-hidden max-h-[65vh]">
                <img
                  src={selectedPhoto.url}
                  alt={selectedPhoto.caption}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-contain"
                />
              </div>

              <div className="p-4 text-center">
                <p className="font-handwriting text-2xl text-slate-800 font-bold mb-1">
                  {selectedPhoto.caption}
                </p>
                {selectedPhoto.date && (
                  <p className="text-xs text-pink-600 font-medium">{selectedPhoto.date}</p>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
