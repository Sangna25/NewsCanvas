import { readFileSync } from 'node:fs';
import { parse } from 'dotenv';

const file = new URL('../../.env', import.meta.url);
const { DATABASE_URL } = parse(readFileSync(file));
if (!DATABASE_URL) {
  throw new Error('Missing DATABASE_URL in backend/.env');
}

export const databaseUrl = DATABASE_URL;
