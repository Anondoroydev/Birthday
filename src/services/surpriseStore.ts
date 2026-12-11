import {
  doc,
  getDoc,
  setDoc,
  updateDoc,
  deleteDoc,
  serverTimestamp,
} from 'firebase/firestore';
import { signInWithPopup, User } from 'firebase/auth';
import { auth, db, googleProvider, handleFirestoreError, OperationType } from '../firebase';
import { SurpriseConfig, PhotoItem } from '../types';
import { resolveAssetUrl, serializeAssetUrl } from '../data/defaultConfig';
import { compressDataUrl } from '../utils/imageCompress';

const ID_PATTERN = /^[a-zA-Z0-9_-]+$/;
const MAX_PHOTOS = 12;

export function generateShareId(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789';
  const bytes = new Uint8Array(12);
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

export async function signInCreatorWithGoogle(): Promise<User> {
  const result = await signInWithPopup(auth, googleProvider);
  return result.user;
}

export function hasCustomUploadedPhotos(config: SurpriseConfig): boolean {
  return config.photos.some((p) => p.url.startsWith('data:image/'));
}

export async function saveSharedSurprise(
  config: SurpriseConfig,
  existingShareId?: string | null
): Promise<string> {
  const user = auth.currentUser;
  if (!user) {
    throw new Error('AUTH_REQUIRED');
  }

  let shareId =
    existingShareId && existingShareId.length >= 4 && existingShareId.length <= 64 && ID_PATTERN.test(existingShareId)
      ? existingShareId
      : generateShareId();

  // Check if an existing doc exists and whether current user owns it
  let isUpdatingOwnDoc = false;
  let previousPhotoIds: string[] = [];

  const existingPath = `surprises/${shareId}`;
  try {
    const snap = await getDoc(doc(db, 'surprises', shareId));
    if (snap.exists()) {
      const data = snap.data();
      if (data.ownerId === user.uid) {
        isUpdatingOwnDoc = true;
        if (Array.isArray(data.photoIds)) {
          previousPhotoIds = data.photoIds.filter((id): id is string => typeof id === 'string');
        }
      } else {
        // Never attempt to overwrite someone else's surprise; generate a fresh shareId
        shareId = generateShareId();
      }
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, existingPath);
  }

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

  for (let i = 0; i < limitedPhotos.length; i++) {
    const photo = limitedPhotos[i];
    const photoId = sanitizeId(photo.id || `photo_${i + 1}`, 'photo', i + 1);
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
  const mutableFields = {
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
    updatedAt: serverTimestamp(),
  };

  const parentPath = `surprises/${shareId}`;
  const parentRef = doc(db, 'surprises', shareId);

  if (isUpdatingOwnDoc) {
    try {
      await updateDoc(parentRef, mutableFields);
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, parentPath);
    }
  } else {
    try {
      await setDoc(parentRef, {
        shareId,
        ownerId: user.uid,
        ...mutableFields,
        createdAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, parentPath);
    }
  }

  // Write each photo in /surprises/{shareId}/photos/{photoId} (parent now guaranteed to exist)
  const previousSet = new Set(previousPhotoIds);
  for (const photo of preparedPhotos) {
    const photoPath = `surprises/${shareId}/photos/${photo.photoId}`;
    const photoRef = doc(db, 'surprises', shareId, 'photos', photo.photoId);
    if (isUpdatingOwnDoc && previousSet.has(photo.photoId)) {
      try {
        await updateDoc(photoRef, {
          url: photo.url,
          caption: photo.caption,
          date: photo.date,
          rotation: photo.rotation,
          order: photo.order,
        });
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, photoPath);
      }
    } else {
      try {
        await setDoc(photoRef, {
          photoId: photo.photoId,
          shareId,
          ownerId: user.uid,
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
    }
  }

  // Clean up any removed photos from previous version
  const nextSet = new Set(photoIds);
  for (const oldId of previousPhotoIds) {
    if (!nextSet.has(oldId)) {
      const delPath = `surprises/${shareId}/photos/${oldId}`;
      try {
        await deleteDoc(doc(db, 'surprises', shareId, 'photos', oldId));
      } catch (error) {
        handleFirestoreError(error, OperationType.DELETE, delPath);
      }
    }
  }

  return shareId;
}

export async function loadSharedSurprise(
  shareId: string
): Promise<Partial<SurpriseConfig> | null> {
  if (!shareId || shareId.length < 4 || shareId.length > 64 || !ID_PATTERN.test(shareId)) {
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
    ? parentData.photoIds.filter(
        (id): id is string => typeof id === 'string' && ID_PATTERN.test(id)
      ).slice(0, MAX_PHOTOS)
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
