import { request } from './client';

export interface ReadingStats {
  totalReadingSeconds: number;
  currentStreak: number;
  longestStreak: number;
}

export function getReadingStats(signal?: AbortSignal) {
  return request<ReadingStats>('reading-stats', { signal });
}

// Reuse the caller's UUID when retrying the same reading interval.
export function recordReading(requestId: string, durationSeconds: number, signal?: AbortSignal) {
  return request<void>('reading-activity', { method: 'POST', signal, body: { requestId, durationSeconds } });
}
