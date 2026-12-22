import type { RequestHandler } from 'express';
import { z } from 'zod';
import { prisma } from '../lib/prisma.js';
import { frontend } from './auth.js';

const username = z.string().trim().toLowerCase().regex(/^[a-z0-9_]{3,24}$/);

const timezone = z.string().trim().min(1).max(100).refine((timeZone) => {
  try {
    new Intl.DateTimeFormat('en', { timeZone });
    return true;
  } catch {
    return false;
  }
}).catch('UTC');

const onboarding = z.object({ username, timezone });

const rename = z.strictObject({ username });

function usernameHandler(mode: 'onboard' | 'rename'): RequestHandler {
  const firstTime = mode === 'onboard';
  const schema = firstTime ? onboarding : rename;

  return async (req, res) => {
    if (req.headers.origin !== frontend || !req.is('application/json')) {
      return res.status(403).json({ message: 'Request denied.' });
    }
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ message: 'Use 3 to 24 letters, numbers or underscores.' });
    }
    try {
      // Keep initial timezone setup separate from later username changes.
      const result = await prisma.user.updateMany({
        where: { id: res.locals.userId, username: firstTime ? null : { not: null } },
        data: parsed.data,
      });
      if (!result.count) {
        const message = firstTime ? 'Your username has already been set.' : 'Complete onboarding first.';
        return res.status(409).json({ message });
      }
      res.status(204).end();
    } catch (error) {
      if (error instanceof Error && 'code' in error && error.code === 'P2002') {
        return res.status(409).json({ message: 'Username already taken. Choose another.' });
      }
      throw error;
    }
  };
}

export const saveUsername = usernameHandler('onboard');
export const changeUsername = usernameHandler('rename');
