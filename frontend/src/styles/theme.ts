import type { Theme } from '../api/user.api';

export function appliedTheme(preference?: Theme) {
  return preference ?? 'Light';
}
