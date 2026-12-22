import type { RequestHandler } from 'express';
import { fromNodeHeaders } from 'better-auth/node';
import { auth } from './auth.js';

export const requireAuth: RequestHandler = async (req, res, next) => {
  if (!auth) return res.status(503).json({ message: 'Authentication is unavailable.' });
  const current = await auth.api.getSession({ headers: fromNodeHeaders(req.headers) });
  if (!current?.user.emailVerified) return res.status(401).json({ message: 'Please sign in again.' });
  res.locals.userId = Number(current.user.id);
  next();
};
