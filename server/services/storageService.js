import path from 'path';
import crypto from 'crypto';
import { fileURLToPath } from 'url';
import prisma from '../utils/prisma.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
export const LOCAL_UPLOADS_DIR = path.resolve(__dirname, '../../uploads');

const ALLOWED_MIME_TYPES = new Set([
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
  'image/avif',
]);

export const MAX_UPLOAD_SIZE_BYTES = 4 * 1024 * 1024; // 4MB (safe for Vercel 4.5MB request limit)

export function validateImageFile(file) {
  if (!file) {
    const err = new Error('No image file was provided.');
    err.status = 400;
    err.expose = true;
    throw err;
  }
  if (!ALLOWED_MIME_TYPES.has(file.mimetype)) {
    const err = new Error('Unsupported file type. Please upload JPG, PNG, WebP, or AVIF images.');
    err.status = 400;
    err.expose = true;
    throw err;
  }
  if (file.size > MAX_UPLOAD_SIZE_BYTES) {
    const err = new Error('File size exceeds the 4MB limit for uploads.');
    err.status = 400;
    err.expose = true;
    throw err;
  }
}

/**
 * Stores uploaded images persistently inside TiDB Cloud MySQL (`UploadedImage` table)
 * and serves them from GET /api/media/:id with long-lived CDN caching.
 * Works identically on localhost and Vercel without requiring Vercel Blob tokens.
 */
export async function uploadImageToBlob(file, folder = 'tours', publicBaseUrl = '') {
  validateImageFile(file);

  const ext = path.extname(file.originalname || '').toLowerCase() || '.jpg';
  const safeExt = ['.jpg', '.jpeg', '.png', '.webp', '.avif'].includes(ext) ? ext : '.jpg';
  const safeFolder = ['tours', 'destinations', 'blog', 'branding'].includes(folder) ? folder : 'tours';
  const filename = `${Date.now()}-${crypto.randomBytes(6).toString('hex')}${safeExt}`;

  const saved = await prisma.uploadedImage.create({
    data: {
      filename,
      folder: safeFolder,
      mimeType: file.mimetype,
      size: file.size,
      data: file.buffer,
    },
    select: {
      id: true,
      filename: true,
      mimeType: true,
      size: true,
    },
  });

  const base = publicBaseUrl ? publicBaseUrl.replace(/\/+$/, '') : '';
  const url = base ? `${base}/api/media/${saved.id}` : `/api/media/${saved.id}`;

  return {
    id: saved.id,
    url,
    pathname: `/api/media/${saved.id}`,
    contentType: saved.mimeType,
    size: saved.size,
    storage: 'mysql-media',
  };
}

export async function deleteBlobImage(url) {
  if (!url || !url.includes('/api/media/')) return;
  try {
    const id = url.split('/api/media/')[1]?.split('?')[0];
    if (id) {
      await prisma.uploadedImage.deleteMany({ where: { id } });
    }
  } catch (err) {
    console.warn('[Storage Service] Could not delete media record:', err.message);
  }
}
