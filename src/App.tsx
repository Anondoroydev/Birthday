import React, { useState, useEffect } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { SurpriseConfig, StepType, PhotoItem, TimelineMilestone } from './types';
import { DEFAULT_CONFIG } from './data/defaultConfig';
import { FloatingHearts } from './components/FloatingHearts';
import { NavigationToolbar } from './components/NavigationToolbar';
import { WelcomeScreen } from './components/WelcomeScreen';
import { HeartQrScreen } from './components/HeartQrScreen';
import { IntroPartyScreen } from './components/IntroPartyScreen';
import { CakeScreen } from './components/CakeScreen';
import { GalleryScreen } from './components/GalleryScreen';
import { LetterScreen } from './components/LetterScreen';
import { TimelineScreen } from './components/TimelineScreen';
import { FinaleScreen } from './components/FinaleScreen';
import { CustomizeModal } from './components/CustomizeModal';
import { romanticAudio } from './utils/audioManager';
import { parseShareFromUrl, syncShareUrlToBrowser } from './utils/shareUrl';

const STORAGE_KEY = 'romantic_birthday_surprise_config_v1';

export default function App() {
  const [{ initialConfig, initialStep, isInviteMode }] = useState(() => {
    let base: SurpriseConfig = { ...DEFAULT_CONFIG };
    const { partialConfig, initialStep: urlStep, isInviteMode: inviteFlag } = parseShareFromUrl();

    if (!inviteFlag && typeof window !== 'undefined') {
      try {
        const saved = localStorage.getItem(STORAGE_KEY);
        if (saved) {
          const parsed = JSON.parse(saved);
          base = { ...base, ...parsed };
        }
      } catch (e) {
        console.warn('Failed to parse saved config:', e);
      }
    }

    if (partialConfig) {
      base = { ...base, ...partialConfig };
    }

    return {
      initialConfig: base,
      initialStep: (urlStep || 'qr') as StepType,
      isInviteMode: inviteFlag,
    };
  });

  const [config, setConfig] = useState<SurpriseConfig>(initialConfig);
  const [currentStep, setCurrentStep] = useState<StepType>(initialStep);
  const [isCustomizeOpen, setIsCustomizeOpen] = useState(false);

  // Keep browser URL synced with customizations so shared link and scanned QR always match
  useEffect(() => {
    syncShareUrlToBrowser(config);
  }, [config]);

  const handleSaveConfig = (newConfig: SurpriseConfig) => {
    if (isInviteMode) return;
    setConfig(newConfig);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(newConfig));
    } catch (e) {
      console.warn('Failed to persist config to localStorage:', e);
    }
  };

  const handleAudioUpload = (file: File) => {
    if (isInviteMode) return;
    const url = URL.createObjectURL(file);
    romanticAudio.setCustomAudio(url);
    const updated = {
      ...config,
      customAudioUrl: url,
      customAudioName: file.name,
    };
    handleSaveConfig(updated);
  };

  const handleAddPhoto = (newPhoto: PhotoItem) => {
    if (isInviteMode) return;
    const updated = {
      ...config,
      photos: [newPhoto, ...config.photos],
    };
    handleSaveConfig(updated);
  };

  const handleAddMilestone = (newMilestone: TimelineMilestone) => {
    if (isInviteMode) return;
    const updated = {
      ...config,
      timeline: [...config.timeline, newMilestone],
    };
    handleSaveConfig(updated);
  };

  return (
    <div className="min-h-[100dvh] w-full overflow-x-hidden bg-gradient-to-br from-rose-100 via-purple-100/60 to-pink-100 text-slate-800 flex flex-col relative selection:bg-pink-300 selection:text-pink-900">
      {/* Floating hearts and ambient particles */}
      <FloatingHearts />

      {/* Top sticky minimalist mobile-first navigation toolbar */}
      <NavigationToolbar
        currentStep={currentStep}
        onSelectStep={(step) => setCurrentStep(step)}
        config={config}
        onOpenCustomize={() => !isInviteMode && setIsCustomizeOpen(true)}
        onAudioUpload={handleAudioUpload}
        isInviteMode={isInviteMode}
      />

      {/* Main Interactive Stage */}
      <main className="flex-1 w-full flex flex-col justify-center items-center py-2 sm:py-6 z-10 relative">
        <AnimatePresence mode="wait">
          {currentStep === 'qr' && (
            <motion.div
              key="step-qr"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{ duration: 0.28 }}
              className="w-full"
            >
              <HeartQrScreen
                config={config}
                onScanComplete={() => setCurrentStep('welcome')}
              />
            </motion.div>
          )}

          {currentStep === 'welcome' && (
            <motion.div
              key="step-welcome"
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              transition={{ duration: 0.28 }}
              className="w-full"
            >
              <WelcomeScreen
                config={config}
                onOpenSurprise={() => setCurrentStep('intro')}
              />
            </motion.div>
          )}

          {currentStep === 'intro' && (
            <motion.div
              key="step-intro"
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -14 }}
              transition={{ duration: 0.28 }}
              className="w-full"
            >
              <IntroPartyScreen
                config={config}
                onNext={() => setCurrentStep('cake')}
              />
            </motion.div>
          )}

          {currentStep === 'cake' && (
            <motion.div
              key="step-cake"
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -14 }}
              transition={{ duration: 0.28 }}
              className="w-full"
            >
              <CakeScreen
                config={config}
                onNext={() => setCurrentStep('gallery')}
              />
            </motion.div>
          )}

          {currentStep === 'gallery' && (
            <motion.div
              key="step-gallery"
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -14 }}
              transition={{ duration: 0.28 }}
              className="w-full"
            >
              <GalleryScreen
                photos={config.photos}
                onAddPhoto={handleAddPhoto}
                onNext={() => setCurrentStep('letter')}
                onBack={() => setCurrentStep('cake')}
                isInviteMode={isInviteMode}
              />
            </motion.div>
          )}

          {currentStep === 'letter' && (
            <motion.div
              key="step-letter"
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -14 }}
              transition={{ duration: 0.28 }}
              className="w-full"
            >
              <LetterScreen
                config={config}
                onNext={() => setCurrentStep('timeline')}
                onBack={() => setCurrentStep('gallery')}
              />
            </motion.div>
          )}

          {currentStep === 'timeline' && (
            <motion.div
              key="step-timeline"
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -14 }}
              transition={{ duration: 0.28 }}
              className="w-full"
            >
              <TimelineScreen
                timeline={config.timeline}
                onAddMilestone={handleAddMilestone}
                onNext={() => setCurrentStep('finale')}
                onBack={() => setCurrentStep('letter')}
                isInviteMode={isInviteMode}
              />
            </motion.div>
          )}

          {currentStep === 'finale' && (
            <motion.div
              key="step-finale"
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -14 }}
              transition={{ duration: 0.28 }}
              className="w-full"
            >
              <FinaleScreen
                config={config}
                onRestart={() => setCurrentStep('qr')}
                onOpenCustomize={() => !isInviteMode && setIsCustomizeOpen(true)}
                isInviteMode={isInviteMode}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Customization Modal (creator mode only) */}
      {!isInviteMode && (
        <CustomizeModal
          isOpen={isCustomizeOpen}
          onClose={() => setIsCustomizeOpen(false)}
          config={config}
          onSaveConfig={handleSaveConfig}
        />
      )}
    </div>
  );
}
