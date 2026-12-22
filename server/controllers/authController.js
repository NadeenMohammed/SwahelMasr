import bcrypt from 'bcryptjs';
import prisma from '../utils/prisma.js';
import { loginSchema } from '../utils/validators.js';
import { AUTH_COOKIE_NAME, signAdminToken } from '../middleware/auth.js';

const COOKIE_OPTIONS = {
  httpOnly: true,
  sameSite: 'lax',
  secure: process.env.NODE_ENV === 'production',
  maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
  path: '/',
};

export async function login(req, res, next) {
  try {
    if (!process.env.JWT_SECRET) {
      return res.status(500).json({ error: 'Server configuration error: JWT_SECRET is missing.' });
    }
    if (!process.env.DATABASE_URL) {
      return res.status(500).json({ error: 'Server configuration error: DATABASE_URL is missing.' });
    }

    const { email, password } = loginSchema.parse(req.body);

    const admin = await prisma.admin.findUnique({
      where: { email: email.toLowerCase() },
    });

    if (!admin || !admin.isActive) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }

    const valid = await bcrypt.compare(password, admin.passwordHash);
    if (!valid) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }

    await prisma.admin.update({
      where: { id: admin.id },
      data: { lastLoginAt: new Date() },
    });

    const token = signAdminToken(admin);
    res.cookie(AUTH_COOKIE_NAME, token, COOKIE_OPTIONS);

    return res.json({
      token,
      admin: {
        id: admin.id,
        name: admin.name,
        email: admin.email,
        role: admin.role,
      },
    });
  } catch (err) {
    return next(err);
  }
}

export async function logout(_req, res) {
  res.clearCookie(AUTH_COOKIE_NAME, { ...COOKIE_OPTIONS, maxAge: 0 });
  return res.json({ message: 'Signed out successfully.' });
}

export async function me(req, res) {
  return res.json({ admin: req.admin });
}
