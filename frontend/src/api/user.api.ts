import { ApiError, request } from './client';

export type Theme = 'Light' | 'Dark' | 'VintageGazette' | 'Editorial' | 'Midnight' | 'Swipe';

export interface Profile {
  username: string | null;
  email: string;
  theme: Theme;
  createdAt: string;
}

export function getProfile(signal?: AbortSignal) {
  return request<{ profile: Profile }>('profile', { signal });
}

export async function saveUsername(username: string, timezone: string) {
  try {
    await request<void>('username', { method: 'POST', body: { username, timezone } });
  } catch (error) {
    // Onboarding refetches the session on success or expiry so its guard can redirect.
    if (!(error instanceof ApiError && error.status === 401)) throw error;
  }
}

export function updateUsername(username: string) {
  return request<void>('profile/username', { method: 'PATCH', body: { username } });
}

export function updateTheme(theme: Theme) {
  return request<void>('profile/theme', { method: 'PATCH', body: { theme } });
}
