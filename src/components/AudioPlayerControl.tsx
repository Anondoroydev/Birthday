import React, { useState, useEffect, useRef } from 'react';
import { Volume2, VolumeX, Play, Pause, Music, Upload } from 'lucide-react';
import { romanticAudio } from '../utils/audioManager';

interface AudioPlayerControlProps {
  customAudioName?: string | null;
  onAudioUpload?: (file: File) => void;
  allowUpload?: boolean;
}

export const AudioPlayerControl: React.FC<AudioPlayerControlProps> = ({
  customAudioName,
  onAudioUpload,
  allowUpload = true,
}) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    romanticAudio.registerStateListener((playing) => {
      setIsPlaying(playing);
    });
    setIsMuted(romanticAudio.getIsMuted());
  }, []);

  const handleTogglePlay = () => {
    romanticAudio.togglePlay(true);
    setIsPlaying(romanticAudio.isPlaying());
  };

  const handleToggleMute = (e: React.MouseEvent) => {
    e.stopPropagation();
    const muted = romanticAudio.toggleMute();
    setIsMuted(muted);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && onAudioUpload) {
      onAudioUpload(file);
    }
  };

  return (
    <div className="relative inline-flex items-center shrink-0">
      {allowUpload && (
        <input
          ref={fileInputRef}
          type="file"
          accept="audio/*"
          onChange={handleFileChange}
          className="hidden"
        />
      )}

      <div className="flex items-center bg-white/85 backdrop-blur-md border border-pink-200 shadow-xs hover:shadow-sm transition-all rounded-full px-1.5 sm:px-2.5 py-1 gap-1.5 sm:gap-2 text-xs">
        {/* Play/Pause Button */}
        <button
          type="button"
          onClick={handleTogglePlay}
          className="w-7 h-7 sm:w-7 sm:h-7 rounded-full bg-gradient-to-r from-pink-500 to-purple-500 text-white flex items-center justify-center hover:scale-105 active:scale-95 transition-transform shadow-xs cursor-pointer shrink-0"
          aria-label={isPlaying ? 'Pause background music' : 'Play background music'}
          title={isPlaying ? 'Pause music' : 'Play music'}
        >
          {isPlaying ? (
            <Pause className="w-3.5 h-3.5 fill-current" />
          ) : (
            <Play className="w-3.5 h-3.5 ml-0.5 fill-current" />
          )}
        </button>

        {/* Compact visualizer + label (label shown on sm+ so mobile header never crowds) */}
        <button
          type="button"
          onClick={handleTogglePlay}
          className="flex items-center gap-1.5 cursor-pointer max-w-[160px]"
          aria-label="Toggle music"
        >
          {isPlaying ? (
            <div className="flex items-end gap-0.5 h-3 shrink-0 px-0.5">
              <span className="w-0.5 bg-pink-500 rounded-full animate-bounce h-2" style={{ animationDelay: '0.1s' }} />
              <span className="w-0.5 bg-purple-500 rounded-full animate-bounce h-3" style={{ animationDelay: '0.3s' }} />
              <span className="w-0.5 bg-pink-400 rounded-full animate-bounce h-1.5" style={{ animationDelay: '0.2s' }} />
            </div>
          ) : (
            <Music className="w-3.5 h-3.5 text-pink-500 shrink-0 hidden sm:block" />
          )}

          <span className="hidden sm:inline truncate text-slate-700 font-medium text-xs">
            {customAudioName
              ? customAudioName
              : isPlaying
              ? 'Playing Melody'
              : 'Play Music'}
          </span>
        </button>

        {/* Mute button */}
        <button
          type="button"
          onClick={handleToggleMute}
          className="w-6 h-6 rounded-full flex items-center justify-center text-slate-500 hover:text-pink-600 transition-colors cursor-pointer shrink-0"
          title={isMuted ? 'Unmute' : 'Mute'}
          aria-label={isMuted ? 'Unmute audio' : 'Mute audio'}
        >
          {isMuted ? (
            <VolumeX className="w-3.5 h-3.5 text-rose-500" />
          ) : (
            <Volume2 className="w-3.5 h-3.5" />
          )}
        </button>

        {/* Upload audio trigger (creator mode only) */}
        {allowUpload && (
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="hidden sm:flex w-6 h-6 rounded-full items-center justify-center text-slate-400 hover:text-purple-600 transition-colors cursor-pointer shrink-0"
            title="Upload your own song (MP3)"
            aria-label="Upload custom audio"
          >
            <Upload className="w-3.5 h-3.5" />
          </button>
        )}
      </div>
    </div>
  );
};
