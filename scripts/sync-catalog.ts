import { copyFile, mkdir } from 'node:fs/promises';

const research = new URL('../../motion-graphics-product-launch-films.csv', import.meta.url);
const snapshot = new URL('../data/films.csv', import.meta.url);
await mkdir(new URL('.', snapshot), { recursive: true });
try {
  await copyFile(research, snapshot);
} catch (error) {
  if (!(error instanceof Error) || !("code" in error) || error.code !== 'ENOENT') throw error;
  await import('node:fs/promises').then(fs => fs.access(snapshot));
}
