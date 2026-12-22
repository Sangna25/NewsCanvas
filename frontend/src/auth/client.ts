import { createAuthClient } from 'better-auth/react';
import { emailOTPClient, inferAdditionalFields } from 'better-auth/client/plugins';

import { backendUrl } from '../api/client';

export const client = createAuthClient({
  baseURL: backendUrl,
  fetchOptions: { credentials: 'include' },
  plugins: [
    emailOTPClient(),
    inferAdditionalFields({ user: { username: { type: 'string', required: false, input: false } } }),
  ],
});
