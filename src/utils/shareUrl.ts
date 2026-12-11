import { SurpriseConfig, StepType } from '../types';
import { DEFAULT_CONFIG } from '../data/defaultConfig';

interface CompactSharePayload {
  rn?: string; // recipientName
  sn?: string; // senderName
  a?: number;  // age
  bd?: string; // birthDate
  cn?: string; // curtainNotice
  cm?: string; // cakeMessage
  ls?: string; // letterSalutation
  lb?: string; // letterBody
  lc?: string; // letterClosing
  fm?: string; // finalMessage
}

const VALID_STEPS: StepType[] = [
  'qr',
  'welcome',
  'intro',
  'cake',
  'gallery',
  'letter',
  'timeline',
  'finale',
];

function encodeBase64Url(str: string): string {
  const bytes = new TextEncoder().encode(str);
  let binary = '';
  bytes.forEach((b) => {
    binary += String.fromCharCode(b);
  });
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function decodeBase64Url(encoded: string): string {
  const padded = encoded.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((encoded.length + 3) % 4);
  const binary = atob(padded);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return new TextDecoder().decode(bytes);
}

export function buildShareUrl(
  config: SurpriseConfig,
  page?: StepType,
  options?: { includeInvite?: boolean; shareId?: string | null }
): string {
  if (typeof window === 'undefined') return '';

  const includeInvite = options?.includeInvite ?? true;
  const shareId = options?.shareId;
  const base = `${window.location.origin}${window.location.pathname}`;
  const params = new URLSearchParams();

  if (shareId) {
    params.set('s', shareId);
    if (includeInvite) {
      params.set('invite', '1');
    }
    if (page && page !== 'qr') {
      params.set('p', page);
    }
    return `${base}?${params.toString()}`;
  }

  const payload: CompactSharePayload = {};

  if (config.recipientName !== DEFAULT_CONFIG.recipientName) payload.rn = config.recipientName;
  if (config.senderName !== DEFAULT_CONFIG.senderName) payload.sn = config.senderName;
  if (config.age !== DEFAULT_CONFIG.age) payload.a = config.age;
  if (config.birthDate !== DEFAULT_CONFIG.birthDate) payload.bd = config.birthDate;
  if (config.curtainNotice !== DEFAULT_CONFIG.curtainNotice) payload.cn = config.curtainNotice;
  if (config.cakeMessage !== DEFAULT_CONFIG.cakeMessage) payload.cm = config.cakeMessage;
  if (config.letterSalutation !== DEFAULT_CONFIG.letterSalutation) payload.ls = config.letterSalutation;
  if (config.letterBody !== DEFAULT_CONFIG.letterBody) payload.lb = config.letterBody;
  if (config.letterClosing !== DEFAULT_CONFIG.letterClosing) payload.lc = config.letterClosing;
  if (config.finalMessage !== DEFAULT_CONFIG.finalMessage) payload.fm = config.finalMessage;

  if (includeInvite) {
    params.set('invite', '1');
  }

  if (Object.keys(payload).length > 0) {
    try {
      const encoded = encodeBase64Url(JSON.stringify(payload));
      // Keep QR code compact and scannable (under ~1200 chars)
      if (encoded.length <= 1200) {
        params.set('d', encoded);
      } else {
        // Fallback to core identity fields so QR always scans fast
        const minimal: CompactSharePayload = {
          rn: payload.rn,
          sn: payload.sn,
          a: payload.a,
          cm: payload.cm,
        };
        params.set('d', encodeBase64Url(JSON.stringify(minimal)));
      }
    } catch {
      // Ignore encoding failure
    }
  }

  if (page && page !== 'qr') {
    params.set('p', page);
  }

  const query = params.toString();
  return query ? `${base}?${query}` : base;
}

export function parseShareFromUrl(): {
  partialConfig: Partial<SurpriseConfig> | null;
  initialStep: StepType | null;
  isInviteMode: boolean;
  shareId: string | null;
} {
  if (typeof window === 'undefined') {
    return { partialConfig: null, initialStep: null, isInviteMode: false, shareId: null };
  }

  const params = new URLSearchParams(window.location.search);
  const rawData = params.get('d');
  const rawPage = params.get('p') as StepType | null;
  const rawShareId = params.get('s');
  const shareId =
    rawShareId && /^[a-zA-Z0-9_-]{12,64}$/.test(rawShareId) ? rawShareId : null;
  const isInviteMode = params.get('invite') === '1' || Boolean(shareId);

  let partialConfig: Partial<SurpriseConfig> | null = null;
  if (rawData) {
    try {
      const decoded = JSON.parse(decodeBase64Url(rawData)) as CompactSharePayload;
      partialConfig = {};
      if (typeof decoded.rn === 'string') partialConfig.recipientName = decoded.rn;
      if (typeof decoded.sn === 'string') partialConfig.senderName = decoded.sn;
      if (typeof decoded.a === 'number' && Number.isFinite(decoded.a)) partialConfig.age = decoded.a;
      if (typeof decoded.bd === 'string') partialConfig.birthDate = decoded.bd;
      if (typeof decoded.cn === 'string') partialConfig.curtainNotice = decoded.cn;
      if (typeof decoded.cm === 'string') partialConfig.cakeMessage = decoded.cm;
      if (typeof decoded.ls === 'string') partialConfig.letterSalutation = decoded.ls;
      if (typeof decoded.lb === 'string') partialConfig.letterBody = decoded.lb;
      if (typeof decoded.lc === 'string') partialConfig.letterClosing = decoded.lc;
      if (typeof decoded.fm === 'string') partialConfig.finalMessage = decoded.fm;
    } catch {
      partialConfig = null;
    }
  }

  const initialStep = rawPage && VALID_STEPS.includes(rawPage) ? rawPage : null;
  return { partialConfig, initialStep, isInviteMode, shareId };
}

export function syncShareUrlToBrowser(config: SurpriseConfig, shareId?: string | null) {
  if (typeof window === 'undefined') return;
  try {
    const params = new URLSearchParams(window.location.search);
    const currentPageParam = params.get('p') as StepType | null;
    const validPage = currentPageParam && VALID_STEPS.includes(currentPageParam) ? currentPageParam : undefined;
    const isAlreadyInvite = params.get('invite') === '1';
    const nextUrl = buildShareUrl(config, validPage, {
      includeInvite: isAlreadyInvite,
      shareId: isAlreadyInvite ? params.get('s') || shareId : undefined,
    });
    if (nextUrl && nextUrl !== window.location.href) {
      window.history.replaceState(null, '', nextUrl);
    }
  } catch {
    // Ignore history API restrictions in sandboxed iframes
  }
}
