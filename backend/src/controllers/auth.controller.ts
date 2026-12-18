import type { Request, Response } from 'express';
import { loginUser, registerUser } from '../services/auth.service.js';
import { SESSION_COOKIE_NAME, signSessionToken } from '../utils/auth.js';
import type { AuthenticatedRequest } from '../middleware/auth.middleware.js';

function setSessionCookie(res: Response, userId: string) {
  const token = signSessionToken(userId);
  res.cookie(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.COOKIE_SECURE === 'true',
    maxAge: 7 * 24 * 60 * 60 * 1000,
    path: '/',
  });
}

export async function registerController(req: Request, res: Response) {
  try {
    const { name, email, password } = req.body;

    if (!name || typeof name !== 'string' || !name.trim()) {
      return res.status(400).json({ success: false, error: 'Name is required' });
    }
    if (!email || typeof email !== 'string' || !email.includes('@')) {
      return res.status(400).json({ success: false, error: 'Valid email is required' });
    }
    if (!password || typeof password !== 'string' || password.length < 6) {
      return res.status(400).json({ success: false, error: 'Password must be at least 6 characters' });
    }

    const user = await registerUser(name, email, password);
    setSessionCookie(res, user.id);

    return res.status(201).json({ success: true, data: user });
  } catch (error: any) {
    const status = error.message?.includes('already exists') ? 409 : 400;
    return res.status(status).json({
      success: false,
      error: error.message || 'Registration failed',
    });
  }
}

export async function loginController(req: Request, res: Response) {
  try {
    const { email, password } = req.body;

    if (!email || typeof email !== 'string' || !password || typeof password !== 'string') {
      return res.status(400).json({ success: false, error: 'Email and password are required' });
    }

    const user = await loginUser(email, password);
    setSessionCookie(res, user.id);

    return res.json({ success: true, data: user });
  } catch (error: any) {
    return res.status(401).json({
      success: false,
      error: error.message || 'Invalid credentials',
    });
  }
}

export async function logoutController(_req: Request, res: Response) {
  res.clearCookie(SESSION_COOKIE_NAME, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.COOKIE_SECURE === 'true',
    path: '/',
  });
  return res.json({ success: true });
}

export async function meController(req: AuthenticatedRequest, res: Response) {
  if (!req.user) {
    return res.status(401).json({ success: false, error: 'Not authenticated' });
  }
  return res.json({ success: true, data: req.user });
}
