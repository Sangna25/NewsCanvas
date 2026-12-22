import 'dotenv/config';
import { category } from '../clstr/schemas.js';
import { prisma } from '../lib/prisma.js';
import { syncNews } from './sync.js';

const args = category.array().length(2).safeParse(process.argv.slice(2));
if (!args.success || args.data[0] === args.data[1]) {
  console.error('Choose two different categories:', category.options.join(', '));
  process.exitCode = 1;
} else {
  try {
    const result = await syncNews(args.data);
    if (!result) console.warn('Another news sync is running.');
    else console.log(result);
    if (result?.status !== 'Success') process.exitCode = 1;
  } catch {
    console.error('News sync could not start or finalize. Check the database connection.');
    process.exitCode = 1;
  } finally {
    await prisma.$disconnect();
  }
}
