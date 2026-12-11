import {
  doc,
  getDoc,
  setDoc,
  serverTimestamp,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../firebase';
import { SurpriseConfig, PhotoItem } from '../types';
import { resolveAssetUrl, serializeAssetUrl } from '../data/defaultConfig';
import { compressDataUrl } from '../utils/imageCompress';

const ID_PATTERN = /^[a-zA-Z0-9_-]+$/;
const SHARE_ID_PATTERN = /^[a-zA-Z0-9_-]{12,64}$/;
const MAX_PHOTOS = 12;

export function generateShareId(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789';
  const bytes = new Uint8Array(14);
  if (typeof crypto !== 'undefined' && crypto.getRandomValues) {
    crypto.getRandomValues(bytes);
  } else {
    for (let i = 0; i < bytes.length; i++) {
      bytes[i] = Math.floor(Math.random() * 256);
    }
  }
  let suffix = '';
  for (let i = 0; i < bytes.length; i++) {
    suffix += chars[bytes[i] % chars.length];
  }
  return `bday_${suffix}`;
}

function sanitizeId(raw: string, fallbackPrefix: string, index: number): string {
  const cleaned = raw.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 60);
  if (cleaned.length >= 1 && ID_PATTERN.test(cleaned)) {
    return cleaned;
  }
  return `${fallbackPrefix}_${index}`;
}

function clampString(value: unknown, maxLen: number, fallback = ''): string {
  const s = typeof value === 'string' ? value.trim() : fallback;
  return s.slice(0, maxLen);
}

function clampNumber(value: unknown, min: number, max: number, fallback: number): number {
  const n = typeof value === 'number' && Number.isFinite(value) ? value : fallback;
  return Math.max(min, Math.min(max, n));
}

export function hasCustomUploadedPhotos(config: SurpriseConfig): boolean {
  return config.photos.some((p) => p.url.startsWith('data:image/'));
}

/**
 * Publishes an immutable, write-once surprise snapshot (including all compressed uploaded photos)
 * to Firestore without requiring any user login. Returns a fresh unguessable shareId.
 */
export async function saveSharedSurprise(config: SurpriseConfig): Promise<string> {
  const shareId = generateShareId();

  // Prepare up to 12 compressed/serialized photos strictly matching SurprisePhoto schema
  const limitedPhotos = config.photos.slice(0, MAX_PHOTOS);
  const preparedPhotos: {
    photoId: string;
    url: string;
    caption: string;
    date: string;
    rotation: number;
    order: number;
  }[] = [];

  const usedPhotoIds = new Set<string>();
  for (let i = 0; i < limitedPhotos.length; i++) {
    const photo = limitedPhotos[i];
    let photoId = sanitizeId(photo.id || `photo_${i + 1}`, 'photo', i + 1);
    while (usedPhotoIds.has(photoId)) {
      photoId = `photo_${i + 1}_${Math.floor(Math.random() * 9999)}`;
    }
    usedPhotoIds.add(photoId);

    let url = serializeAssetUrl(photo.url);
    if (url.startsWith('data:image/')) {
      url = await compressDataUrl(url);
    }
    if (url.length < 9 || url.length > 400000) {
      continue;
    }
    preparedPhotos.push({
      photoId,
      url,
      caption: clampString(photo.caption, 140, 'Sweet memory'),
      date: clampString(photo.date || '', 60, ''),
      rotation: clampNumber(photo.rotation, -20, 20, 0),
      order: i,
    });
  }

  const photoIds = preparedPhotos.map((p) => p.photoId);
  const parentPath = `surprises/${shareId}`;
  const parentRef = doc(db, 'surprises', shareId);

  // Step 1: Create parent surprise snapshot first (required by photos Master Gate)
  try {
    await setDoc(parentRef, {
      shareId,
      recipientName: clampString(config.recipientName, 80, 'My Love') || 'My Love',
      senderName: clampString(config.senderName, 80, 'Yours Forever') || 'Yours Forever',
      age: clampNumber(config.age, 1, 150, 20),
      birthDate: clampString(config.birthDate, 60, ''),
      curtainNotice: clampString(config.curtainNotice, 120, ''),
      cakeMessage: clampString(config.cakeMessage, 140, 'Happy Birthday!'),
      letterSalutation: clampString(config.letterSalutation, 120, ''),
      letterBody: clampString(config.letterBody, 4000, ''),
      letterClosing: clampString(config.letterClosing, 160, ''),
      finalMessage: clampString(config.finalMessage, 1000, ''),
      photoIds,
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, parentPath);
  }

  // Step 2: Create each pre-declared photo document under /surprises/{shareId}/photos/{photoId}
  await Promise.all(
    preparedPhotos.map(async (photo) => {
      const photoPath = `surprises/${shareId}/photos/${photo.photoId}`;
      const photoRef = doc(db, 'surprises', shareId, 'photos', photo.photoId);
      try {
        await setDoc(photoRef, {
          photoId: photo.photoId,
          shareId,
          url: photo.url,
          caption: photo.caption,
          date: photo.date,
          rotation: photo.rotation,
          order: photo.order,
          createdAt: serverTimestamp(),
        });
      } catch (error) {
        handleFirestoreError(error, OperationType.CREATE, photoPath);
      }
    })
  );

  return shareId;
}

export async function loadSharedSurprise(
  shareId: string
): Promise<Partial<SurpriseConfig> | null> {
  if (!shareId || !SHARE_ID_PATTERN.test(shareId)) {
    return null;
  }

  const parentPath = `surprises/${shareId}`;
  let parentData: Record<string, unknown> | null = null;
  try {
    const snap = await getDoc(doc(db, 'surprises', shareId));
    if (!snap.exists()) {
      return null;
    }
    parentData = snap.data() as Record<string, unknown>;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, parentPath);
  }

  if (!parentData) return null;

  const photoIds = Array.isArray(parentData.photoIds)
    ? parentData.photoIds
        .filter((id): id is string => typeof id === 'string' && ID_PATTERN.test(id))
        .slice(0, MAX_PHOTOS)
    : [];

  const fetchedPhotos: (PhotoItem & { order: number })[] = [];

  await Promise.all(
    photoIds.map(async (photoId, idx) => {
      const photoPath = `surprises/${shareId}/photos/${photoId}`;
      try {
        const photoSnap = await getDoc(doc(db, 'surprises', shareId, 'photos', photoId));
        if (!photoSnap.exists()) return;
        const p = photoSnap.data();
        if (typeof p.url !== 'string') return;
        fetchedPhotos.push({
          id: photoId,
          url: resolveAssetUrl(p.url),
          caption: typeof p.caption === 'string' ? p.caption : '',
          date: typeof p.date === 'string' ? p.date : '',
          rotation: typeof p.rotation === 'number' ? p.rotation : 0,
          order: typeof p.order === 'number' ? p.order : idx,
        });
      } catch (error) {
        handleFirestoreError(error, OperationType.GET, photoPath);
      }
    })
  );

  fetchedPhotos.sort((a, b) => a.order - b.order);

  const photos: PhotoItem[] = fetchedPhotos.map(({ order: _order, ...rest }) => rest);

  const partial: Partial<SurpriseConfig> = {};
  if (typeof parentData.recipientName === 'string') partial.recipientName = parentData.recipientName;
  if (typeof parentData.senderName === 'string') partial.senderName = parentData.senderName;
  if (typeof parentData.age === 'number') partial.age = parentData.age;
  if (typeof parentData.birthDate === 'string') partial.birthDate = parentData.birthDate;
  if (typeof parentData.curtainNotice === 'string') partial.curtainNotice = parentData.curtainNotice;
  if (typeof parentData.cakeMessage === 'string') partial.cakeMessage = parentData.cakeMessage;
  if (typeof parentData.letterSalutation === 'string') partial.letterSalutation = parentData.letterSalutation;
  if (typeof parentData.letterBody === 'string') partial.letterBody = parentData.letterBody;
  if (typeof parentData.letterClosing === 'string') partial.letterClosing = parentData.letterClosing;
  if (typeof parentData.finalMessage === 'string') partial.finalMessage = parentData.finalMessage;
  if (photos.length > 0) partial.photos = photos;

  return partial;
}
