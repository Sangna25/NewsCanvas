import { client } from './client';

export type SignInAction = 'send' | 'verify' | 'google';

export async function signIn(action: SignInAction, email: string, otp: string) {
  const { error } = action === 'google'
    ? await client.signIn.social({ provider: 'google', callbackURL: location.origin + '/signin' })
    : action === 'verify'
      ? await client.signIn.emailOtp({ email, otp })
      : await client.emailOtp.sendVerificationOtp({ email, type: 'sign-in' });

  if (!error) return null;
  if (error.status === 429) {
    return { rateLimited: true, message: 'Too many requests. Wait a minute before trying again.' };
  }
  const message = action === 'google' ? 'Google sign-in unavailable.'
    : action === 'send' ? 'Unable to send a code. Check your address and try again later.'
    : error.status >= 500 ? 'Sign-in unavailable. Please try again later.'
    : 'Invalid or expired code. Try again or request a new code.';
  return { rateLimited: false, message };
}
