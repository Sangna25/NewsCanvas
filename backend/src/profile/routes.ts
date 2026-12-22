import { Router } from 'express';
import { z } from 'zod';
import { frontend } from '../auth/auth.js';
import { changeUsername } from '../auth/username.js';
import { Theme } from '../generated/prisma/enums.js';
import { prisma } from '../lib/prisma.js';

export const profileRouter = Router();

profileRouter.get('/', async (_req, res) => {
  const profile = await prisma.user.findUnique({
    where: { id: res.locals.userId },
    select: { username: true, email: true, theme: true, createdAt: true },
  });
  if (!profile) return res.status(404).json({ message: 'Profile not found.' });
  res.json({ profile });
});

profileRouter.patch('/username', changeUsername);

const themeUpdate = z.strictObject({ theme: z.enum(Theme) });

profileRouter.patch('/theme', async (req, res) => {
  if (req.headers.origin !== frontend || !req.is('application/json')) {
    return res.status(403).json({ message: 'Request denied.' });
  }
  const parsed = themeUpdate.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ message: 'Invalid theme.' });

  const result = await prisma.user.updateMany({
    where: { id: res.locals.userId },
    data: parsed.data,
  });
  if (!result.count) return res.status(404).json({ message: 'Profile not found.' });
  res.status(204).end();
});
