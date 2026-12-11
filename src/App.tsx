import React, { useState, useEffect, useCallback } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { onAuthStateChanged, User } from 'firebase/auth';
import { Heart } from 'lucide-react';
import { SurpriseConfig, StepType, PhotoItem, TimelineMilestone } from './types';
import { DEFAULT_CONFIG, resolveAssetUrl } from './data/defaultConfig';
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
import { auth } from './firebase';
import {
  hasCustomUploadedPhotos,
  loadSharedSurprise,
  saveSharedSurprise,
  signInCreatorWithGoogle,
} from './services/surpriseStore';

const STORAGE_KEY = 'romantic_birthday_surprise_config_v1';
const SHARE_ID_STORAGE_KEY = 'romantic_birthday_surprise_share_id_v1';

export default function App() {
  const [{ initialConfig, initialStep, isInviteMode, urlShareId, savedShareId }] = useState(() => {
    let base: SurpriseConfig = { ...DEFAULT_CONFIG };
    const {
      partialConfig,
      initialStep: urlStep,
      isInviteMode: inviteFlag,
      shareId: incomingShareId,
    } = parseShareFromUrl();

    let storedShareId: string | null = null;
    if (!inviteFlag && typeof window !== 'undefined') {
      try {
        storedShareId = localStorage.getItem(SHARE_ID_STORAGE_KEY);
        const saved = localStorage.getItem(STORAGE_KEY);
        if (saved) {
          const parsed = JSON.parse(saved);
          base = {
            ...base,
            ...parsed,
            photos: Array.isArray(parsed.photos)
              ? parsed.photos.map((p: PhotoItem) => ({ ...p, url: resolveAssetUrl(p.url) }))
              : base.photos,
            timeline: Array.isArray(parsed.timeline)
              ? parsed.timeline.map((t: TimelineMilestone) => ({
                  ...t,
                  imageUrl: t.imageUrl ? resolveAssetUrl(t.imageUrl) : t.imageUrl,
                }))
              : base.timeline,
          };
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
      urlShareId: incomingShareId,
      savedShareId: incomingShareId || storedShareId,
    };
  });

  const [config, setConfig] = useState<SurpriseConfig>(initialConfig);
  const [currentStep, setCurrentStep] = useState<StepType>(initialStep);
  const [isCustomizeOpen, setIsCustomizeOpen] = useState(false);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [shareId, setShareId] = useState<string | null>(savedShareId);
  const [isCloudDirty, setIsCloudDirty] = useState<boolean>(
    !savedShareId && hasCustomUploadedPhotos(initialConfig)
  );
  const [isSyncingCloud, setIsSyncingCloud] = useState(false);
  const [isLoadingShared, setIsLoadingShared] = useState<boolean>(Boolean(urlShareId));

  // Track Firebase Auth user state cleanly
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setCurrentUser(user);
    });
    return unsubscribe;
  }, []);

  // Load shared birthday surprise (including custom uploaded photos!) from Firestore when opened via ?s=<shareId>
  useEffect(() => {
    if (!urlShareId) return;
    let cancelled = false;
    setIsLoadingShared(true);

    loadSharedSurprise(urlShareId)
      .then((loaded) => {
        if (!cancelled && loaded) {
          setConfig((prev) => ({ ...prev, ...loaded }));
        }
      })
      .catch((err) => {
        console.warn('Failed to load shared surprise from Firestore:', err);
      })
      .finally(() => {
        if (!cancelled) {
          setIsLoadingShared(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [urlShareId]);

  // Keep browser URL synced with customizations so shared link and scanned QR always match
  useEffect(() => {
    syncShareUrlToBrowser(config, shareId);
  }, [config, shareId]);

  const handleSaveConfig = useCallback(
    (newConfig: SurpriseConfig) => {
      if (isInviteMode) return;
      setConfig(newConfig);
      setIsCloudDirty(true);
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(newConfig));
      } catch (e) {
        console.warn('Failed to persist config to localStorage:', e);
      }
    },
    [isInviteMode]
  );

  const publishConfigToCloud = useCallback(
    async (targetConfig: SurpriseConfig): Promise<string | null> => {
      if (isInviteMode) return shareId;
      setIsSyncingCloud(true);
      try {
        if (!auth.currentUser) {
          await signInCreatorWithGoogle();
        }
        const newShareId = await saveSharedSurprise(targetConfig, shareId);
        setShareId(newShareId);
        setIsCloudDirty(false);
        try {
          localStorage.setItem(SHARE_ID_STORAGE_KEY, newShareId);
        } catch {
          // Ignore storage quota errors
        }
        return newShareId;
      } finally {
        setIsSyncingCloud(false);
      }
    },
    [isInviteMode, shareId]
  );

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

  const needsCloudSync = !isInviteMode && (isCloudDirty || (!shareId && hasCustomUploadedPhotos(config)));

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
        {isLoadingShared ? (
          <div className="flex flex-col items-center justify-center min-h-[calc(100dvh-100px)] px-4 text-center">
            <motion.div
              animate={{ scale: [1, 1.15, 1] }}
              transition={{ duration: 1.2, repeat: Infinity }}
              className="w-16 h-16 rounded-full bg-gradient-to-tr from-pink-500 to-purple-500 flex items-center justify-center text-white shadow-xl mb-4"
            >
              <Heart className="w-8 h-8 fill-white" />
            </motion.div>
            <p className="font-extrabold text-base text-[#47233e]">
              Opening your birthday surprise...
            </p>
            <p className="text-xs text-pink-600 mt-1">
              Loading your special photos and wishes 💖
            </p>
          </div>
        ) : (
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
                  shareId={shareId}
                  needsCloudSync={needsCloudSync}
                  isSyncingCloud={isSyncingCloud}
                  isInviteMode={isInviteMode}
                  onPublishShareLink={() => publishConfigToCloud(config)}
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
                  shareId={shareId}
                  needsCloudSync={needsCloudSync}
                  isSyncingCloud={isSyncingCloud}
                  onPublishShareLink={() => publishConfigToCloud(config)}
                />
              </motion.div>
            )}
          </AnimatePresence>
        )}
      </main>

      {/* Customization Modal (creator mode only) */}
      {!isInviteMode && (
        <CustomizeModal
          isOpen={isCustomizeOpen}
          onClose={() => setIsCustomizeOpen(false)}
          config={config}
          onSaveConfig={handleSaveConfig}
          onSaveAndPublish={publishConfigToCloud}
          isSignedIn={Boolean(currentUser)}
        />
      )}
    </div>
  );
}
