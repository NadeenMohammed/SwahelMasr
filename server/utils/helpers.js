import crypto from 'crypto';

/**
 * Generates a unique human-readable booking reference: SM-YYYYMMDD-XXXX
 */
export function generateBookingRef() {
  const now = new Date();
  const y = now.getUTCFullYear();
  const m = String(now.getUTCMonth() + 1).padStart(2, '0');
  const d = String(now.getUTCDate()).padStart(2, '0');
  const rand = crypto.randomBytes(2).toString('hex').toUpperCase();
  return `SM-${y}${m}${d}-${rand}`;
}

/**
 * Basic HTML entity escape to prevent XSS inside email templates and logs
 */
export function escapeHtml(value = '') {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

/**
 * Creates a clean URL slug from text
 */
export function slugify(text = '') {
  return String(text)
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, '')
    .replace(/[\s_-]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

/**
 * Converts rows into RFC 4180 CSV string with formula injection protection
 */
export function toCsv(headers, rows) {
  const safeCell = (val) => {
    const str = val === null || val === undefined ? '' : String(val);
    const neutralized = /^[=+\-@\t\r]/.test(str) ? `'${str}` : str;
    return `"${neutralized.replaceAll('"', '""')}"`;
  };
  const headerLine = headers.map((h) => safeCell(h.label)).join(',');
  const dataLines = rows.map((row) => headers.map((h) => safeCell(row[h.key])).join(','));
  return [headerLine, ...dataLines].join('\r\n');
}

/**
 * Serializes Prisma Decimal/Date fields safely to numbers/strings for JSON
 */
export function serializeTour(tour) {
  if (!tour) return null;
  return {
    ...tour,
    price: Number(tour.price),
    salePrice: tour.salePrice !== null && tour.salePrice !== undefined ? Number(tour.salePrice) : null,
    childPriceRatio: tour.childPriceRatio !== undefined ? Number(tour.childPriceRatio) : 0.5,
  };
}

export function serializeBooking(booking) {
  if (!booking) return null;
  return {
    ...booking,
    unitPrice: Number(booking.unitPrice),
    totalPrice: Number(booking.totalPrice),
    tour: booking.tour ? serializeTour(booking.tour) : undefined,
  };
}
