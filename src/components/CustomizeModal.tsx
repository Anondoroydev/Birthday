import React, { useState, useRef, useEffect } from 'react';
import { motion } from 'motion/react';
import { Save, RotateCcw, Upload, Trash2, Heart, Music, Check, CloudUpload } from 'lucide-react';
import { SurpriseConfig, PhotoItem } from '../types';
import { DEFAULT_CONFIG } from '../data/defaultConfig';
import { romanticAudio } from '../utils/audioManager';
import { compressImageFile } from '../utils/imageCompress';

interface CustomizeModalProps {
  isOpen: boolean;
  onClose: () => void;
  config: SurpriseConfig;
  onSaveConfig: (newConfig: SurpriseConfig) => void;
  onSaveAndPublish?: (newConfig: SurpriseConfig) => Promise<string | null>;
  isSignedIn?: boolean;
}

export const CustomizeModal: React.FC<CustomizeModalProps> = ({
  isOpen,
  onClose,
  config,
  onSaveConfig,
  onSaveAndPublish,
  isSignedIn = false,
}) => {
  const [activeTab, setActiveTab] = useState<'basics' | 'letter' | 'photos' | 'music'>('basics');
  const [formData, setFormData] = useState<SurpriseConfig>({ ...config });
  const [savedSuccess, setSavedSuccess] = useState(false);
  const [isProcessingPhotos, setIsProcessingPhotos] = useState(false);
  const [isPublishing, setIsPublishing] = useState(false);
  const [publishNote, setPublishNote] = useState<string | null>(null);
  const [confirmingReset, setConfirmingReset] = useState(false);

  const photoInputRef = useRef<HTMLInputElement>(null);
  const audioInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen) {
      setFormData({ ...config });
      setConfirmingReset(false);
      setPublishNote(null);
    }
  }, [isOpen, config]);

  if (!isOpen) return null;

  const handleTextChange = (field: keyof SurpriseConfig, value: any) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleAddPhotos = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    const remainingSlots = Math.max(0, 12 - formData.photos.length);
    if (remainingSlots === 0) {
      setPublishNote('Maximum 12 photos allowed. Remove one before adding more.');
      return;
    }

    setIsProcessingPhotos(true);
    setPublishNote(null);
    const filesToProcess = Array.from(files).slice(0, remainingSlots);
    const newPhotos: PhotoItem[] = [];

    for (let i = 0; i < filesToProcess.length; i++) {
      const file = filesToProcess[i];
      try {
        const compressedUrl = await compressImageFile(file);
        if (compressedUrl) {
          newPhotos.push({
            id: `photo_${Date.now()}_${i}`,
            url: compressedUrl,
            caption: file.name.replace(/\.[^/.]+$/, '').slice(0, 120),
            date: 'Sweet memory',
            rotation: Number(((Math.random() - 0.5) * 4).toFixed(1)),
          });
        }
      } catch {
        // Skip unreadable image file
      }
    }

    if (newPhotos.length > 0) {
      setFormData((prev) => ({
        ...prev,
        photos: [...prev.photos, ...newPhotos].slice(0, 12),
      }));
    }
    setIsProcessingPhotos(false);
    e.target.value = '';
  };

  const handleRemovePhoto = (id: string) => {
    setFormData((prev) => ({
      ...prev,
      photos: prev.photos.filter((p) => p.id !== id),
    }));
  };

  const handleAudioUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const url = URL.createObjectURL(file);
    romanticAudio.setCustomAudio(url);
    setFormData((prev) => ({
      ...prev,
      customAudioUrl: url,
      customAudioName: file.name,
    }));
  };

  const handleRemoveAudio = () => {
    romanticAudio.setCustomAudio(null);
    setFormData((prev) => ({
      ...prev,
      customAudioUrl: null,
      customAudioName: null,
    }));
  };

  const handleResetDefaults = () => {
    if (!confirmingReset) {
      setConfirmingReset(true);
      setTimeout(() => setConfirmingReset(false), 4000);
      return;
    }
    setFormData({ ...DEFAULT_CONFIG });
    romanticAudio.setCustomAudio(null);
    setConfirmingReset(false);
  };

  const handleSave = async () => {
    onSaveConfig(formData);
    const hasUploadedPhotos = formData.photos.some((p) => p.url.startsWith('data:image/'));

    // Auto-sync to cloud if already signed in OR if user uploaded custom photos so invite link always shows them
    if (onSaveAndPublish && (isSignedIn || hasUploadedPhotos)) {
      setIsPublishing(true);
      setPublishNote(null);
      try {
        await onSaveAndPublish(formData);
      } catch {
        setIsPublishing(false);
        setPublishNote(
          'Saved on this device! Sign in with Google when tapping Share so your uploaded photos appear on other phones.'
        );
        return;
      }
      setIsPublishing(false);
    }

    setSavedSuccess(true);
    setTimeout(() => {
      setSavedSuccess(false);
      onClose();
    }, 650);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-2.5 sm:p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 15 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 15 }}
        className="w-full max-w-2xl bg-white rounded-2xl border-2 border-[#47233e] shadow-[4px_5px_0px_rgba(71,35,62,0.85)] sm:shadow-[6px_8px_0px_rgba(71,35,62,0.85)] max-h-[92dvh] flex flex-col overflow-hidden"
      >
        {/* Titlebar */}
        <div className="bg-gradient-to-r from-pink-500 via-pink-600 to-purple-600 px-4 py-3 flex items-center justify-between border-b-2 border-[#47233e] text-white">
          <div className="flex items-center gap-2 font-retro text-xs sm:text-sm font-bold tracking-wider">
            <Heart className="w-4 h-4 text-white fill-white" />
            <span>CUSTOMIZE_SURPRISE.EXE</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-6 h-6 rounded-md bg-white/20 hover:bg-white/40 text-white flex items-center justify-center text-sm font-bold transition-all cursor-pointer"
          >
            ×
          </button>
        </div>

        {/* Tab navigation */}
        <div className="flex items-center gap-1 p-2 bg-pink-50/70 border-b border-pink-100 overflow-x-auto text-xs font-semibold">
          <button
            type="button"
            onClick={() => setActiveTab('basics')}
            className={`px-3 py-1.5 rounded-lg transition-all whitespace-nowrap cursor-pointer ${
              activeTab === 'basics'
                ? 'bg-pink-500 text-white shadow-xs'
                : 'text-slate-600 hover:text-pink-600'
            }`}
          >
            Basics & Names
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('letter')}
            className={`px-3 py-1.5 rounded-lg transition-all whitespace-nowrap cursor-pointer ${
              activeTab === 'letter'
                ? 'bg-pink-500 text-white shadow-xs'
                : 'text-slate-600 hover:text-pink-600'
            }`}
          >
            Love Letter
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('photos')}
            className={`px-3 py-1.5 rounded-lg transition-all whitespace-nowrap cursor-pointer ${
              activeTab === 'photos'
                ? 'bg-pink-500 text-white shadow-xs'
                : 'text-slate-600 hover:text-pink-600'
            }`}
          >
            Photos ({formData.photos.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('music')}
            className={`px-3 py-1.5 rounded-lg transition-all whitespace-nowrap cursor-pointer ${
              activeTab === 'music'
                ? 'bg-pink-500 text-white shadow-xs'
                : 'text-slate-600 hover:text-pink-600'
            }`}
          >
            Background Music
          </button>
        </div>

        {/* Form Body */}
        <div className="p-4 sm:p-6 overflow-y-auto flex-1 space-y-4 text-xs sm:text-sm">
          {/* TAB 1: Basics */}
          {activeTab === 'basics' && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Birthday Person Name *
                  </label>
                  <input
                    type="text"
                    value={formData.recipientName}
                    onChange={(e) => handleTextChange('recipientName', e.target.value)}
                    placeholder="e.g. Sarah / My Girl"
                    className="w-full px-3 py-2 border border-pink-200 rounded-lg focus:outline-pink-500"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Your Name / Sender *
                  </label>
                  <input
                    type="text"
                    value={formData.senderName}
                    onChange={(e) => handleTextChange('senderName', e.target.value)}
                    placeholder="e.g. Bunty / Your Love"
                    className="w-full px-3 py-2 border border-pink-200 rounded-lg focus:outline-pink-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Age Turning *
                  </label>
                  <input
                    type="number"
                    value={formData.age}
                    onChange={(e) => handleTextChange('age', parseInt(e.target.value) || 20)}
                    min={1}
                    max={120}
                    className="w-full px-3 py-2 border border-pink-200 rounded-lg focus:outline-pink-500"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Birthday Date
                  </label>
                  <input
                    type="text"
                    value={formData.birthDate}
                    onChange={(e) => handleTextChange('birthDate', e.target.value)}
                    placeholder="e.g. November 9"
                    className="w-full px-3 py-2 border border-pink-200 rounded-lg focus:outline-pink-500"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Curtain Secret Warning Notice
                </label>
                <input
                  type="text"
                  value={formData.curtainNotice}
                  onChange={(e) => handleTextChange('curtainNotice', e.target.value)}
                  placeholder="e.g. DO NOT LIFT UNTIL 20 YEARS 🎀"
                  className="w-full px-3 py-2 border border-pink-200 rounded-lg focus:outline-pink-500"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Cake Header Greeting
                </label>
                <input
                  type="text"
                  value={formData.cakeMessage}
                  onChange={(e) => handleTextChange('cakeMessage', e.target.value)}
                  placeholder="e.g. Happy Birthday, My Girl! 💖"
                  className="w-full px-3 py-2 border border-pink-200 rounded-lg focus:outline-pink-500"
                />
              </div>
            </div>
          )}

          {/* TAB 2: Love Letter */}
          {activeTab === 'letter' && (
            <div className="space-y-4">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Letter Salutation
                </label>
                <input
                  type="text"
                  value={formData.letterSalutation}
                  onChange={(e) => handleTextChange('letterSalutation', e.target.value)}
                  placeholder="e.g. My favorite person 💖"
                  className="w-full px-3 py-2 border border-pink-200 rounded-lg focus:outline-pink-500"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Personalized Love Letter Body (Types out with typewriter effect) *
                </label>
                <textarea
                  rows={8}
                  value={formData.letterBody}
                  onChange={(e) => handleTextChange('letterBody', e.target.value)}
                  className="w-full px-3 py-2 border border-pink-200 rounded-lg focus:outline-pink-500 font-sans leading-relaxed"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Letter Closing
                </label>
                <input
                  type="text"
                  value={formData.letterClosing}
                  onChange={(e) => handleTextChange('letterClosing', e.target.value)}
                  placeholder="e.g. I love you forever and ever and ever 💖🎉"
                  className="w-full px-3 py-2 border border-pink-200 rounded-lg focus:outline-pink-500"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Emotional Final Message (Finale Screen)
                </label>
                <textarea
                  rows={3}
                  value={formData.finalMessage}
                  onChange={(e) => handleTextChange('finalMessage', e.target.value)}
                  className="w-full px-3 py-2 border border-pink-200 rounded-lg focus:outline-pink-500"
                />
              </div>
            </div>
          )}

          {/* TAB 3: Photos */}
          {activeTab === 'photos' && (
            <div className="space-y-4">
              <input
                ref={photoInputRef}
                type="file"
                multiple
                accept="image/*"
                onChange={handleAddPhotos}
                className="hidden"
              />

              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h4 className="font-semibold text-slate-800">
                    Gallery Memories ({formData.photos.length}/12)
                  </h4>
                  <p className="text-xs text-slate-500">
                    Upload your own favorite photos — saved to the cloud so they show up on your invite link & QR code.
                  </p>
                </div>
                <button
                  type="button"
                  disabled={isProcessingPhotos || formData.photos.length >= 12}
                  onClick={() => photoInputRef.current?.click()}
                  className="px-3 py-2 rounded-lg bg-pink-500 hover:bg-pink-600 text-white font-semibold text-xs flex items-center gap-1.5 shadow-xs transition-colors cursor-pointer disabled:opacity-60"
                >
                  <Upload className="w-3.5 h-3.5" />
                  <span>{isProcessingPhotos ? 'Optimizing...' : 'Upload Photos'}</span>
                </button>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {formData.photos.map((photo) => (
                  <div
                    key={photo.id}
                    className="relative bg-white p-2 rounded-xl border border-pink-200 shadow-xs group"
                  >
                    <div className="aspect-4/3 rounded-lg overflow-hidden bg-slate-100 mb-2">
                      <img
                        src={photo.url}
                        alt={photo.caption}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <input
                      type="text"
                      value={photo.caption}
                      onChange={(e) => {
                        const val = e.target.value;
                        setFormData((prev) => ({
                          ...prev,
                          photos: prev.photos.map((p) =>
                            p.id === photo.id ? { ...p, caption: val } : p
                          ),
                        }));
                      }}
                      className="w-full text-[11px] px-1.5 py-1 border border-pink-100 rounded focus:outline-pink-400"
                    />
                    <button
                      type="button"
                      onClick={() => handleRemovePhoto(photo.id)}
                      className="absolute top-3 right-3 w-6 h-6 rounded-full bg-rose-500 text-white flex items-center justify-center opacity-80 hover:opacity-100 transition-opacity shadow-xs"
                      title="Delete photo"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 4: Music */}
          {activeTab === 'music' && (
            <div className="space-y-4">
              <input
                ref={audioInputRef}
                type="file"
                accept="audio/*"
                onChange={handleAudioUpload}
                className="hidden"
              />

              <div className="bg-pink-50/80 rounded-xl border border-pink-200 p-4">
                <div className="flex items-center gap-2 mb-2 text-pink-700 font-semibold">
                  <Music className="w-4 h-4" />
                  <span>Background Soundtrack</span>
                </div>
                <p className="text-xs text-slate-600 mb-4 leading-relaxed">
                  By default, our built-in romantic lofi music box chime plays soft melodic chords of Happy Birthday. You can also upload your partner's favorite song (MP3, WAV, M4A) directly from your device!
                </p>

                {formData.customAudioName ? (
                  <div className="bg-white rounded-lg p-3 border border-pink-300 flex items-center justify-between">
                    <div className="flex items-center gap-2 overflow-hidden">
                      <Music className="w-4 h-4 text-pink-500 shrink-0" />
                      <span className="font-semibold text-slate-800 text-xs truncate">
                        {formData.customAudioName}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={handleRemoveAudio}
                      className="text-xs text-rose-500 hover:text-rose-700 font-semibold flex items-center gap-1"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Remove</span>
                    </button>
                  </div>
                ) : (
                  <div className="text-xs text-slate-500 italic mb-2">
                    Currently using: Romantic Lofi Chimes Synthesizer 🎵
                  </div>
                )}

                <div className="mt-4 flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => audioInputRef.current?.click()}
                    className="px-4 py-2.5 bg-pink-500 hover:bg-pink-600 text-white font-semibold text-xs rounded-lg flex items-center gap-1.5 transition-colors shadow-xs cursor-pointer"
                  >
                    <Upload className="w-3.5 h-3.5" />
                    <span>Upload Custom Audio File</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => romanticAudio.togglePlay(true)}
                    className="px-3.5 py-2.5 bg-white border border-pink-300 text-pink-700 font-semibold text-xs rounded-lg hover:bg-pink-100 transition-colors cursor-pointer"
                  >
                    Test Play Sound
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Optional publish note */}
        {publishNote && (
          <div className="px-4 py-2 bg-amber-50 border-t border-amber-200 text-[11px] text-amber-800 font-medium">
            {publishNote}
          </div>
        )}

        {/* Footer actions */}
        <div className="p-3 sm:p-4 bg-pink-50/50 border-t border-pink-100 flex flex-wrap items-center justify-between gap-2.5">
          <button
            type="button"
            onClick={handleResetDefaults}
            className={`text-xs flex items-center gap-1 font-semibold transition-colors cursor-pointer ${
              confirmingReset ? 'text-rose-600' : 'text-slate-500 hover:text-slate-700'
            }`}
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>{confirmingReset ? 'Tap again to confirm reset' : 'Reset Defaults'}</span>
          </button>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg text-xs font-semibold text-slate-600 bg-white border border-slate-200 hover:bg-slate-50 transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="button"
              disabled={isPublishing || isProcessingPhotos}
              onClick={handleSave}
              className="px-5 py-2 rounded-lg text-xs font-bold text-white bg-gradient-to-r from-pink-500 to-purple-600 retro-button flex items-center gap-1.5 shadow-xs cursor-pointer disabled:opacity-60"
            >
              {isPublishing ? (
                <>
                  <CloudUpload className="w-3.5 h-3.5 text-white" />
                  <span>Saving to Invite Link...</span>
                </>
              ) : savedSuccess ? (
                <>
                  <Check className="w-3.5 h-3.5 text-white" />
                  <span>Saved!</span>
                </>
              ) : (
                <>
                  <Save className="w-3.5 h-3.5" />
                  <span>Save Changes</span>
                </>
              )}
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  );
};
