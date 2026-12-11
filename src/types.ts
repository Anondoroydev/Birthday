export interface PhotoItem {
  id: string;
  url: string;
  caption: string;
  date?: string;
  rotation?: number;
}

export interface TimelineMilestone {
  id: string;
  title: string;
  date: string;
  description: string;
  imageUrl?: string;
  emoji: string;
}

export interface BirthdayWish {
  id: string;
  title: string;
  message: string;
  author?: string;
  emoji: string;
}

export interface SurpriseConfig {
  recipientName: string;
  senderName: string;
  age: number;
  birthDate: string;
  relationship: string;
  curtainNotice: string;
  introMessage: string;
  cakeMessage: string;
  letterSalutation: string;
  letterBody: string;
  letterClosing: string;
  finalMessage: string;
  photos: PhotoItem[];
  timeline: TimelineMilestone[];
  wishes: BirthdayWish[];
  reasonsToLove: string[];
  themeColor: 'pink' | 'purple' | 'rose' | 'lavender';
  customAudioUrl?: string | null;
  customAudioName?: string | null;
}

export type StepType = 
  | 'qr'          // 0: Heart-shaped QR code chat card (TikTok 0s-3s)
  | 'welcome'     // 1: Stage curtain pull (TikTok 6s)
  | 'intro'       // 2: PARTY.EXE - Born X years ago today (TikTok 12s)
  | 'cake'        // 3: CAKE.EXE - Blow, cut, and eat cake (TikTok 15s)
  | 'gallery'     // 4: GALLERY.EXE - Polaroid memories (TikTok 18s-21s)
  | 'letter'      // 5: LETTER.EXE - Wax seal & typewriter love letter (TikTok 24s-36s)
  | 'timeline'    // 6: TIMELINE.EXE - Memory path
  | 'finale';     // 7: SURPRISE.EXE - Fireworks & eternal love
