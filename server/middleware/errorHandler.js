import { ZodError } from 'zod';

export function notFoundHandler(req, res) {
  res.status(404).json({ error: `Route not found: ${req.method} ${req.originalUrl}` });
}

export function errorHandler(err, req, res, _next) {
  if (err instanceof ZodError) {
    return res.status(400).json({
      error: 'Validation failed. Please check your input.',
      details: err.errors.map((e) => ({
        field: e.path.join('.'),
        message: e.message,
      })),
    });
  }

  // Prisma connection / auth errors
  if (err?.code === 'P1000') {
    return res.status(503).json({ error: 'Database authentication failed. Check DATABASE_URL credentials.' });
  }
  if (err?.code === 'P1001' || err?.code === 'P1002') {
    return res.status(503).json({ error: 'Database is waking up or unreachable. Please retry in a moment.' });
  }

  // Prisma known request errors
  if (err?.code === 'P2002') {
    return res.status(409).json({
      error: 'A record with this unique value already exists.',
      field: err.meta?.target,
    });
  }
  if (err?.code === 'P2025') {
    return res.status(404).json({ error: 'The requested record was not found.' });
  }
  if (err?.code === 'P2003') {
    return res.status(400).json({
      error: 'This record is linked to other records and cannot be deleted or updated.',
    });
  }

  if (err?.code === 'LIMIT_FILE_SIZE') {
    return res.status(400).json({ error: 'File size exceeds the 4MB maximum limit.' });
  }

  const status = err.status || err.statusCode || 500;
  const message =
    status >= 500 && process.env.NODE_ENV === 'production' && !err.expose
      ? 'An unexpected server error occurred.'
      : err.message || 'An unexpected error occurred.';

  if (status >= 500) {
    console.error('[Sawahel Masr API Error]', err);
  }

  return res.status(status).json({ error: message });
}
