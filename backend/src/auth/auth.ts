import { createHmac } from 'node:crypto';
import { betterAuth } from 'better-auth';
import { prismaAdapter } from 'better-auth/adapters/prisma';
import { APIError, createAuthMiddleware } from 'better-auth/api';
import { emailOTP } from 'better-auth/plugins/email-otp';
import { z } from 'zod';
import { prisma } from '../lib/prisma.js';
import { mailReady, sendCode } from './mail.js';

const { BETTER_AUTH_SECRET, GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET } = process.env;
export const frontend = new URL(process.env.FRONTEND_URL || 'http://localhost:5173').origin;
const baseURL = new URL(process.env.BETTER_AUTH_URL || 'http://localhost:3000').origin;
const google = GOOGLE_CLIENT_ID && GOOGLE_CLIENT_SECRET ? {
  clientId: GOOGLE_CLIENT_ID,
  clientSecret: GOOGLE_CLIENT_SECRET,
  mapProfileToUser(profile: { email_verified?: boolean }) {
    if (profile.email_verified !== true) throw new APIError('FORBIDDEN');
    return { image: undefined };
  },
} : undefined;

const email = z.string().trim().toLowerCase().pipe(z.email().max(254));
const send = z.object({ email, type: z.literal('sign-in') });
const verify = z.object({ email, otp: z.string().regex(/^\d{6}$/) });
const cooldown = new Set<string>();

function configureAuth(secret: string) {
  return betterAuth({
    appName: 'NewsCanvas',
    secret,
    baseURL,
    trustedOrigins: [frontend],
    database: prismaAdapter(prisma, { provider: 'postgresql' }),
    logger: { disabled: true },
    advanced: {
      database: { generateId: 'serial' },
      ipAddress: { ipAddressHeaders: ['x-newscanvas-ip'] },
      useSecureCookies: baseURL.startsWith('https:'),
      defaultCookieAttributes: { httpOnly: true, sameSite: 'lax' },
    },
    user: { additionalFields: {
      username: { type: 'string', required: false, input: false },
    } },
    session: { expiresIn: 604800, updateAge: 86400 },
    account: {
      encryptOAuthTokens: true,
      accountLinking: { enabled: true, requireLocalEmailVerified: true, trustedProviders: [] },
    },
    emailAndPassword: { enabled: false },
    socialProviders: google ? { google } : {},
    rateLimit: {
      enabled: true, window: 60, max: 60,
      customRules: {
        '/sign-in/social': { window: 60, max: 10 },
        '/email-otp/send-verification-otp': { window: 60, max: 3 },
        '/sign-in/email-otp': { window: 60, max: 10 },
      },
    },
    hooks: {
      before: createAuthMiddleware(async (ctx) => {
        if (ctx.path === '/sign-in/social') {
          if (ctx.body?.idToken || ctx.body?.provider !== 'google') throw new APIError('BAD_REQUEST');
          if (!google) throw new APIError('SERVICE_UNAVAILABLE');
          return { context: { body: {
            provider: 'google', callbackURL: frontend + '/signin', errorCallbackURL: frontend + '/signin?error=google',
          } } };
        }
        const sending = ctx.path === '/email-otp/send-verification-otp';
        if (!sending && ctx.path !== '/sign-in/email-otp') return;
        const result = (sending ? send : verify).safeParse(ctx.body);
        if (!result.success) throw new APIError('BAD_REQUEST');
        if (sending) {
          if (!mailReady) throw new APIError('SERVICE_UNAVAILABLE');
          const key = result.data.email;
          if (cooldown.has(key)) throw new APIError('TOO_MANY_REQUESTS');
          cooldown.add(key);
          setTimeout(() => cooldown.delete(key), 60000).unref();
        }
        return { context: { body: result.data } };
      }),
    },
    plugins: [emailOTP({
      otpLength: 6, expiresIn: 300, allowedAttempts: 5,
      storeOTP: {
        hash: async (otp) => createHmac('sha256', secret).update(otp).digest('hex'),
      },
      async sendVerificationOTP({ email, otp, type }) {
        if (type !== 'sign-in') throw new APIError('BAD_REQUEST');
        try {
          await sendCode(email, otp);
        } catch {
          throw new APIError('SERVICE_UNAVAILABLE', { message: 'Email delivery failed.' });
        }
      },
    })],
  });
}

export const auth = BETTER_AUTH_SECRET && BETTER_AUTH_SECRET.length >= 32
  ? configureAuth(BETTER_AUTH_SECRET) : null;
