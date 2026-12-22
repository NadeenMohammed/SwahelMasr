import { put, del } from '@vercel/blob';
import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { fileURLToPath } from 'url';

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
    throw err;
  }
  if (!ALLOWED_MIME_TYPES.has(file.mimetype)) {
    const err = new Error('Unsupported file type. Please upload JPG, PNG, WebP, or AVIF images.');
    err.status = 400;
    throw err;
  }
  if (file.size > MAX_UPLOAD_SIZE_BYTES) {
    const err = new Error('File size exceeds the 4MB limit for uploads.');
    err.status = 400;
    throw err;
  }
}

export async function uploadImageToBlob(file, folder = 'tours', publicBaseUrl = '') {
  validateImageFile(file);

  const ext = path.extname(file.originalname || '').toLowerCase() || '.jpg';
  const safeExt = ['.jpg', '.jpeg', '.png', '.webp', '.avif'].includes(ext) ? ext : '.jpg';
  const safeFolder = ['tours', 'destinations', 'blog', 'branding'].includes(folder) ? folder : 'tours';
  const filename = `${Date.now()}-${crypto.randomBytes(6).toString('hex')}${safeExt}`;
  const relativeKey = `${safeFolder}/${filename}`;

  // Production / Cloud path: Vercel Blob
  const rawBlobToken = (process.env.BLOB_READ_WRITE_TOKEN || '')
    .trim()
    .replace(/^["']|["']$/g, '')
    .trim();

  if (rawBlobToken) {
    try {
      const blob = await put(relativeKey, file.buffer, {
        access: 'public',
        contentType: file.mimetype,
        token: rawBlobToken,
      });

      return {
        url: blob.url,
        pathname: blob.pathname,
        contentType: file.mimetype,
        size: file.size,
        storage: 'vercel-blob',
      };
    } catch (blobErr) {
      console.error('[Storage Service] Vercel Blob upload failed:', blobErr);
      const err = new Error(`Cloud upload failed: ${blobErr?.message || 'Check BLOB_READ_WRITE_TOKEN in Vercel.'}`);
      err.status = 502;
      err.expose = true;
      throw err;
    }
  }

  // On Vercel serverless without token, refuse ephemeral filesystem writes
  if (process.env.VERCEL === '1') {
    const err = new Error(
      'Cloud storage is not configured on Vercel. Set BLOB_READ_WRITE_TOKEN in Vercel Environment Variables and redeploy.'
    );
    err.status = 503;
    err.expose = true;
    throw err;
  }

  // Local development fallback: save safely under sawahel-masr/uploads/
  try {
    const targetDir = path.join(LOCAL_UPLOADS_DIR, safeFolder);
    fs.mkdirSync(targetDir, { recursive: true });
    const targetPath = path.join(targetDir, filename);
    fs.writeFileSync(targetPath, file.buffer);
  } catch (fsErr) {
    console.error('[Storage Service] Local upload failed:', fsErr);
    const err = new Error(
      'Local upload storage is unavailable. Configure BLOB_READ_WRITE_TOKEN or paste a hosted image URL.'
    );
    err.status = 503;
    err.expose = true;
    throw err;
  }

  const base = publicBaseUrl || `http://localhost:${process.env.PORT || 5000}`;
  return {
    url: `${base}/uploads/${relativeKey}`,
    pathname: `/uploads/${relativeKey}`,
    contentType: file.mimetype,
    size: file.size,
    storage: 'local-dev',
  };
}

export async function deleteBlobImage(url) {
  if (!url) return;
  if (process.env.BLOB_READ_WRITE_TOKEN && url.includes('blob.vercel-storage.com')) {
    try {
      await del(url, { token: process.env.BLOB_READ_WRITE_TOKEN });
    } catch (err) {
      console.warn('[Storage Service] Could not delete blob:', err.message);
    }
    return;
  }

  // Local dev cleanup
  if (process.env.VERCEL !== '1' && url.includes('/uploads/')) {
    try {
      const idx = url.indexOf('/uploads/');
      const rel = url.slice(idx + '/uploads/'.length);
      const resolved = path.resolve(LOCAL_UPLOADS_DIR, rel);
      if (resolved.startsWith(LOCAL_UPLOADS_DIR) && fs.existsSync(resolved)) {
        fs.unlinkSync(resolved);
      }
    } catch (err) {
      console.warn('[Storage Service] Could not delete local upload:', err.message);
    }
  }
}
