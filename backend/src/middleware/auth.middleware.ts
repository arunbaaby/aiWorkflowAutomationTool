import type { Request, Response, NextFunction } from 'express';
import { prisma } from '../db/prisma.js';
import { parseCookies, SESSION_COOKIE_NAME, verifySessionToken } from '../utils/auth.js';

export interface AuthenticatedRequest extends Request {
  user?: {
    id: string;
    email: string;
    name: string;
  };
}

export async function requireAuth(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
) {
  try {
    const cookies = parseCookies(req.headers.cookie);
    const token = cookies[SESSION_COOKIE_NAME];

    if (!token) {
      return res.status(401).json({ success: false, error: 'Authentication required' });
    }

    const payload = verifySessionToken(token);
    if (!payload) {
      return res.status(401).json({ success: false, error: 'Invalid or expired session' });
    }

    const user = await prisma.user.findUnique({
      where: { id: payload.userId },
      select: { id: true, email: true, name: true },
    });

    if (!user) {
      return res.status(401).json({ success: false, error: 'User not found' });
    }

    req.user = user;
    next();
  } catch {
    return res.status(401).json({ success: false, error: 'Authentication failed' });
  }
}
