export const backendUrl = (import.meta.env.VITE_BACKEND_URL || 'http://localhost:3000')
  .replace(/\/+$/, '');

export class ApiError extends Error {
  constructor(message: string, readonly status: number) {
    super(message);
    this.name = 'ApiError';
  }
}

type Options = {
  method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
  body?: object;
  signal?: AbortSignal;
};

export async function request<T>(path: string, options: Options = {}): Promise<T> {
  const { method = 'GET', body, signal } = options;
  let response: Response;
  try {
    response = await fetch(backendUrl + '/api/' + path, {
      method,
      credentials: 'include',
      cache: 'no-store',
      signal,
      headers: body ? { 'Content-Type': 'application/json' } : undefined,
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch (error) {
    if (signal?.aborted) throw error;
    throw new ApiError('Cannot reach the server. Please try again.', 0);
  }

  if (response.status === 204 && method !== 'GET') return undefined as T;
  const payload: unknown = await response.json().catch(error => {
    if (signal?.aborted) throw error;
    return null;
  });
  if (!response.ok) {
    const message = payload !== null && typeof payload === 'object' && 'message' in payload &&
      typeof payload.message === 'string' && payload.message.trim();
    throw new ApiError(message || 'Request failed. Please try again.', response.status);
  }
  if (!payload || typeof payload !== 'object' || Array.isArray(payload)) {
    throw new ApiError('Unexpected server response. Please try again.', response.status);
  }
  return payload as T;
}
