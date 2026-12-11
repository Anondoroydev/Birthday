import React, { useState, useMemo } from 'react';
import { motion } from 'motion/react';
import QRCode from 'qrcode';
import { Heart, Lock, CheckCheck, Share2, Check } from 'lucide-react';
import { SurpriseConfig } from '../types';
import { triggerHeartRain, triggerConfettiBurst } from '../utils/confetti';
import { romanticAudio } from '../utils/audioManager';
import { buildShareUrl } from '../utils/shareUrl';

interface HeartQrScreenProps {
  config: SurpriseConfig;
  onScanComplete: () => void;
  shareId?: string | null;
  needsCloudSync?: boolean;
  isSyncingCloud?: boolean;
  isInviteMode?: boolean;
  onPublishShareLink?: () => Promise<string | null>;
}

export const HeartQrScreen: React.FC<HeartQrScreenProps> = ({
  config,
  onScanComplete,
  shareId = null,
  needsCloudSync = false,
  isSyncingCloud = false,
  isInviteMode = false,
  onPublishShareLink,
}) => {
  const [isScanning, setIsScanning] = useState(false);
  const [copied, setCopied] = useState(false);
  const [syncError, setSyncError] = useState<string | null>(null);

  // Real shareable URL of this exact page (uses compact cloud shareId when published so all uploaded photos load!)
  const shareUrl = useMemo(() => {
    return (
      buildShareUrl(config, undefined, { includeInvite: true, shareId }) ||
      (typeof window !== 'undefined' ? window.location.href : 'https://example.com')
    );
  }, [config, shareId]);

  // Generate real scannable QR code matrix with high error correction ('H')
  // High error correction allows a heart icon in the center while remaining 100% scannable by phone cameras
  const qrMatrix = useMemo(() => {
    try {
      const qr = QRCode.create(shareUrl, { errorCorrectionLevel: 'H' });
      const size = qr.modules.size;
      const data = qr.modules.data;
      const cells: { x: number; y: number; isFinder: boolean }[] = [];

      const isFinderZone = (r: number, c: number) => {
        const topLeft = r < 7 && c < 7;
        const topRight = r < 7 && c >= size - 7;
        const bottomLeft = r >= size - 7 && c < 7;
        return topLeft || topRight || bottomLeft;
      };

      // Reserve tiny center circle (~13% radius) for heart badge
      const center = (size - 1) / 2;
      const clearRadius = Math.max(2.6, size * 0.125);

      for (let r = 0; r < size; r++) {
        for (let c = 0; c < size; c++) {
          const isDark = Boolean(data[r * size + c]);
          if (!isDark) continue;

          const dist = Math.hypot(r - center, c - center);
          if (dist < clearRadius) continue;

          cells.push({
            x: c,
            y: r,
            isFinder: isFinderZone(r, c),
          });
        }
      }

      return { size, cells };
    } catch {
      return null;
    }
  }, [shareUrl]);

  const handleScan = () => {
    if (isScanning) return;
    setIsScanning(true);
    romanticAudio.play(true);
    triggerHeartRain();

    setTimeout(() => {
      triggerConfettiBurst();
      onScanComplete();
    }, 1100);
  };

  const copyTextToClipboard = async (text: string) => {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      await navigator.clipboard.writeText(text);
    } else {
      const temp = document.createElement('textarea');
      temp.value = text;
      temp.style.position = 'fixed';
      temp.style.opacity = '0';
      document.body.appendChild(temp);
      temp.select();
      document.execCommand('copy');
      document.body.removeChild(temp);
    }
  };

  const handleCopyShareLink = async (e: React.MouseEvent) => {
    e.stopPropagation();
    setSyncError(null);
    let finalShareId = shareId;

    if (!isInviteMode && needsCloudSync && onPublishShareLink) {
      try {
        finalShareId = await onPublishShareLink();
      } catch {
        setSyncError('Sign in with Google to include uploaded photos in the invite link.');
        return;
      }
    }

    const urlToCopy =
      buildShareUrl(config, undefined, { includeInvite: true, shareId: finalShareId }) || shareUrl;

    try {
      await copyTextToClipboard(urlToCopy);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      setCopied(false);
    }
  };

  const quietZone = 3;
  const totalViewBox = qrMatrix ? qrMatrix.size + quietZone * 2 : 33;

  return (
    <div className="flex flex-col items-center justify-center min-h-[calc(100dvh-72px)] px-3 sm:px-4 py-3 select-none">
      {/* Chat Card Frame inspired by TikTok reference */}
      <motion.div
        initial={{ opacity: 0, scale: 0.94, y: 16 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
        onClick={handleScan}
        className="w-full max-w-[340px] sm:max-w-sm bg-slate-900/95 text-white rounded-3xl p-4 sm:p-5 shadow-2xl border border-pink-300/25 relative overflow-hidden cursor-pointer group"
        title="Scan with your phone camera or tap to open"
      >
        {/* Chat header */}
        <div className="flex items-center justify-between pb-3 border-b border-white/10 text-xs text-slate-300 gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-pink-500 to-rose-500 flex items-center justify-center text-white text-xs font-bold shadow-xs shrink-0">
              <Heart className="w-4 h-4 fill-white" />
            </div>
            <div className="flex flex-col min-w-0">
              <span className="font-semibold text-white text-xs truncate">{config.senderName}</span>
              <span className="text-[10px] text-pink-300">For {config.recipientName}</span>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleCopyShareLink}
              disabled={isSyncingCloud}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white/10 hover:bg-pink-500/30 text-[11px] text-pink-200 transition-colors cursor-pointer disabled:opacity-60"
              title="Copy exact invite link with your photos"
            >
              {copied ? <Check className="w-3 h-3 text-emerald-400" /> : <Share2 className="w-3 h-3" />}
              <span>{isSyncingCloud ? 'Saving...' : copied ? 'Copied' : 'Share'}</span>
            </button>
            <div className="hidden xs:flex items-center gap-0.5 text-[10px] text-slate-400">
              <span>2:40 pm</span>
              <CheckCheck className="w-3.5 h-3.5 text-sky-400" />
            </div>
          </div>
        </div>

        {/* Message Bubble with Real Scannable Romantic Heart-Styled QR */}
        <div className="mt-3.5 bg-[#1e293b]/95 rounded-2xl p-3.5 sm:p-4 border border-white/10 shadow-inner flex flex-col items-center text-center relative overflow-hidden">
          {/* Message Header */}
          <div className="flex items-center gap-1.5 text-xs font-semibold text-pink-200 mb-3">
            <span>Happy birthday, {config.recipientName}!</span>
            <Heart className="w-3.5 h-3.5 fill-pink-500 text-pink-500 animate-pulse shrink-0" />
          </div>

          {/* Romantic Heart-Framed Real Scannable QR Container */}
          <div className="relative p-2.5 sm:p-3 bg-white rounded-2xl shadow-xl border-2 border-pink-300/80 flex flex-col items-center justify-center">
            {/* Romantic heart corner accents (outside quiet zone so scanning is 100% reliable) */}
            <Heart className="w-3.5 h-3.5 text-pink-500 fill-pink-500 absolute -top-2 -left-2 drop-shadow-xs pointer-events-none" />
            <Heart className="w-3.5 h-3.5 text-pink-500 fill-pink-500 absolute -top-2 -right-2 drop-shadow-xs pointer-events-none" />
            <Heart className="w-3.5 h-3.5 text-rose-500 fill-rose-500 absolute -bottom-2 -left-2 drop-shadow-xs pointer-events-none" />
            <Heart className="w-3.5 h-3.5 text-rose-500 fill-rose-500 absolute -bottom-2 -right-2 drop-shadow-xs pointer-events-none" />

            {/* Viewfinder corner brackets */}
            <div className="absolute top-1.5 left-1.5 w-3.5 h-3.5 border-t-2 border-l-2 border-pink-500/80 rounded-tl-xs pointer-events-none" />
            <div className="absolute top-1.5 right-1.5 w-3.5 h-3.5 border-t-2 border-r-2 border-pink-500/80 rounded-tr-xs pointer-events-none" />
            <div className="absolute bottom-1.5 left-1.5 w-3.5 h-3.5 border-b-2 border-l-2 border-pink-500/80 rounded-bl-xs pointer-events-none" />
            <div className="absolute bottom-1.5 right-1.5 w-3.5 h-3.5 border-b-2 border-r-2 border-pink-500/80 rounded-br-xs pointer-events-none" />

            {/* Laser scanning line on tap */}
            {isScanning && (
              <motion.div
                initial={{ top: '8%' }}
                animate={{ top: '92%' }}
                transition={{ duration: 0.95, ease: 'easeInOut' }}
                className="absolute inset-x-2 h-1 bg-gradient-to-r from-transparent via-pink-500 to-transparent shadow-[0_0_12px_#ec4899] z-20 pointer-events-none rounded-full"
              />
            )}

            {/* 100% Real Scannable Pink Heart-Emblem QR SVG */}
            <div className="w-[210px] h-[210px] sm:w-[228px] sm:h-[228px] relative flex items-center justify-center">
              {qrMatrix ? (
                <svg
                  viewBox={`0 0 ${totalViewBox} ${totalViewBox}`}
                  className="w-full h-full"
                  role="img"
                  aria-label="Scannable birthday surprise QR code"
                >
                  <defs>
                    <linearGradient id="realQrPinkGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" stopColor="#9d174d" />
                      <stop offset="50%" stopColor="#be185d" />
                      <stop offset="100%" stopColor="#db2777" />
                    </linearGradient>
                  </defs>

                  {/* Crisp white background + quiet zone for guaranteed camera scanning */}
                  <rect width={totalViewBox} height={totalViewBox} fill="#ffffff" rx="2" />

                  {/* Real QR Modules */}
                  <g fill="url(#realQrPinkGrad)">
                    {qrMatrix.cells.map((cell, idx) => (
                      <rect
                        key={idx}
                        x={cell.x + quietZone}
                        y={cell.y + quietZone}
                        width={cell.isFinder ? 1.02 : 0.92}
                        height={cell.isFinder ? 1.02 : 0.92}
                        rx={cell.isFinder ? 0.15 : 0.32}
                      />
                    ))}
                  </g>

                  {/* Center Heart Badge (fits safely inside error-correction center zone) */}
                  <g transform={`translate(${totalViewBox / 2}, ${totalViewBox / 2})`}>
                    <circle
                      cx="0"
                      cy="0"
                      r={Math.max(2.3, qrMatrix.size * 0.11)}
                      fill="#ffffff"
                      stroke="#ec4899"
                      strokeWidth="0.45"
                    />
                    <path
                      d="M0 1.45 C -1.35 0.35, -2.0 -0.25, -2.0 -1.0 C -2.0 -1.65, -1.45 -2.1, -0.8 -2.1 C -0.35 -2.1, -0.1 -1.85, 0 -1.6 C 0.1 -1.85, 0.35 -2.1, 0.8 -2.1 C 1.45 -2.1, 2.0 -1.65, 2.0 -1.0 C 2.0 -0.25, 1.35 0.35, 0 1.45 Z"
                      fill="#ec4899"
                      transform={`scale(${Math.max(0.75, qrMatrix.size / 36)})`}
                    />
                  </g>
                </svg>
              ) : (
                <div className="text-xs text-slate-500 p-4">Generating QR...</div>
              )}
            </div>
          </div>

          {/* Bottom tag: "Open when alone" */}
          <div className="mt-3 flex items-center justify-center gap-1.5 text-xs text-pink-200 font-medium">
            <Lock className="w-3.5 h-3.5 text-pink-400" />
            <span>Open when alone...</span>
          </div>
        </div>

        {/* Clear dual instruction: Scan with camera OR Tap to open */}
        <div className="mt-3.5 text-center space-y-1">
          <p className="text-xs text-pink-300 font-semibold animate-pulse">
            {isScanning ? 'Scanning surprise...' : 'Scan with phone camera or tap here to open'}
          </p>
          {!isInviteMode && needsCloudSync && !syncError && (
            <p className="text-[11px] text-amber-200/90">
              Tap Share above to save your uploaded photos into this QR & invite link
            </p>
          )}
          {syncError && (
            <p className="text-[11px] text-rose-300 font-medium">{syncError}</p>
          )}
        </div>
      </motion.div>
    </div>
  );
};
