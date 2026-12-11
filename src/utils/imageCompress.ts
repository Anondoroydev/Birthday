/**
 * Compresses image files or data URLs into sharp, compact JPEG data URLs
 * so uploaded personal photos load fast and fit cleanly in Firestore documents.
 */

const MAX_DIMENSION = 1080;
const MAX_DATA_URL_CHARS = 340000; // Safely below Firestore rule 400,000 char cap

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = (err) => reject(err);
    img.src = src;
  });
}

function renderCompressed(img: HTMLImageElement, maxDim: number, quality: number): string {
  let { width, height } = img;
  if (width > maxDim || height > maxDim) {
    if (width >= height) {
      height = Math.max(1, Math.round((height * maxDim) / width));
      width = maxDim;
    } else {
      width = Math.max(1, Math.round((width * maxDim) / height));
      height = maxDim;
    }
  }

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Canvas 2D context unavailable');
  }
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, width, height);
  ctx.drawImage(img, 0, 0, width, height);
  return canvas.toDataURL('image/jpeg', quality);
}

export async function compressDataUrl(dataUrl: string): Promise<string> {
  if (!dataUrl.startsWith('data:image/')) return dataUrl;
  if (dataUrl.length <= MAX_DATA_URL_CHARS && dataUrl.startsWith('data:image/jpeg')) {
    return dataUrl;
  }

  const img = await loadImage(dataUrl);
  const attempts: [number, number][] = [
    [MAX_DIMENSION, 0.82],
    [900, 0.74],
    [760, 0.66],
    [640, 0.58],
    [520, 0.5],
  ];

  let result = dataUrl;
  for (const [dim, quality] of attempts) {
    result = renderCompressed(img, dim, quality);
    if (result.length <= MAX_DATA_URL_CHARS) {
      return result;
    }
  }
  return result.slice(0, MAX_DATA_URL_CHARS);
}

export async function compressImageFile(file: File): Promise<string> {
  const rawDataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = (err) => reject(err);
    reader.readAsDataURL(file);
  });
  return compressDataUrl(rawDataUrl);
}
