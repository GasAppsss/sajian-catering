const ALLOWED_IMAGE_TYPES = new Set(['image/jpeg', 'image/jpg', 'image/png', 'image/webp']);
const MAX_RAW_FILE_BYTES = 8 * 1024 * 1024; // 8 MB raw file guard

export function resolveMediaUrl(url) {
  const raw = String(url || '').trim();
  if (!raw) return '';
  if (/^(https?:|data:image\/|blob:)/i.test(raw)) return raw;
  const base = import.meta.env.BASE_URL || '/';
  const normalizedBase = base.endsWith('/') ? base : `${base}/`;
  const cleanPath = raw.replace(/^\/+/, '');
  return `${normalizedBase}${cleanPath}`;
}

export function estimateDataUrlBytes(dataUrl = '') {
  const idx = dataUrl.indexOf(',');
  if (idx === -1) return 0;
  const base64 = dataUrl.slice(idx + 1);
  return Math.floor((base64.length * 3) / 4);
}

export function formatKb(bytes) {
  if (!bytes || bytes <= 0) return '0 KB';
  return `${Math.max(1, Math.round(bytes / 1024))} KB`;
}

export async function compressImageFile(
  file,
  { maxWidth = 960, maxHeight = 720, quality = 0.82 } = {}
) {
  if (!file) throw new Error('Pilih berkas gambar terlebih dahulu.');
  if (!ALLOWED_IMAGE_TYPES.has(file.type)) {
    throw new Error('Format foto harus JPG, PNG, atau WebP.');
  }
  if (file.size > MAX_RAW_FILE_BYTES) {
    throw new Error('Ukuran file terlalu besar (maksimal 8 MB sebelum kompresi).');
  }

  const rawDataUrl = await new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(new Error('Gagal membaca file gambar.'));
    reader.readAsDataURL(file);
  });

  // Fallback for non-browser / jsdom test environments where Canvas image decoding is stubbed
  if (typeof document === 'undefined' || typeof Image === 'undefined') {
    return rawDataUrl;
  }

  try {
    const img = await new Promise((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error('Gambar tidak dapat diproses.'));
      el.src = rawDataUrl;
    });

    const scale = Math.min(1, maxWidth / (img.width || maxWidth), maxHeight / (img.height || maxHeight));
    const width = Math.max(1, Math.round((img.width || maxWidth) * scale));
    const height = Math.max(1, Math.round((img.height || maxHeight) * scale));

    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) return rawDataUrl;

    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, width, height);
    ctx.drawImage(img, 0, 0, width, height);

    let compressed = canvas.toDataURL('image/webp', quality);
    if (!compressed.startsWith('data:image/webp')) {
      compressed = canvas.toDataURL('image/jpeg', quality);
    }
    if (compressed.length > 420000) {
      compressed = canvas.toDataURL('image/jpeg', 0.68);
    }
    return compressed;
  } catch {
    return rawDataUrl;
  }
}
