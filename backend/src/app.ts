import cors from 'cors';
import express, { type ErrorRequestHandler } from 'express';
import { toNodeHandler } from 'better-auth/node';
import { auth, frontend } from './auth/auth.js';
import { list } from './news/interactions.js';
import { readingStats, recordReading } from './reading/routes.js';
import { profileRouter } from './profile/routes.js';
import { newsRouter } from './news/routes.js';
import { requireAuth } from './auth/requireAuth.js';
import { saveUsername } from './auth/username.js';

export const app = express();
app.use(cors({ origin: frontend, credentials: true }));
app.get('/health', (_req, res) => { res.json({ status: 'ok' }); });

const handler = auth && toNodeHandler(auth);
const endpoints = new Set([
  '/api/auth/email-otp/send-verification-otp',
  '/api/auth/sign-in/email-otp',
  '/api/auth/sign-in/social',
  '/api/auth/callback/google',
  '/api/auth/get-session',
  '/api/auth/sign-out',
]);

// Better Auth reads the request stream directly, before Express parses JSON.
app.all('/api/auth/*splat', async (req, res) => {
  if (!endpoints.has(req.path)) return res.status(404).json({ message: 'Endpoint not found.' });
  if (!handler) return res.status(503).json({ message: 'Authentication is not configured.' });
  if (req.method === 'POST' && req.headers.origin !== frontend) return res.status(403).json({ message: 'Request denied.' });
  req.headers['x-newscanvas-ip'] = req.ip || '127.0.0.1';
  await handler(req, res);
});

app.post('/api/reading-activity', requireAuth, express.json({ limit: '2kb' }), recordReading);
app.get('/api/reading-stats', requireAuth, readingStats);
app.use('/api/profile', requireAuth, express.json({ limit: '2kb' }), profileRouter);
app.use('/api/news', requireAuth, newsRouter);
app.get('/api/likes', requireAuth, list('like'));
app.get('/api/bookmarks', requireAuth, list('bookmark'));
app.post('/api/username', requireAuth, express.json({ limit: '2kb' }), saveUsername);

const handleError: ErrorRequestHandler = (error, _req, res, _next) => {
  if (res.headersSent) return res.end();
  const status = error.status === 400 || error.status === 413 ? error.status : 500;
  res.status(status).json({ message: 'Request failed.' });
};
app.use(handleError);
