import {strToU8, zipSync} from 'fflate';
import type {SourcePackage} from './installer-source';

export function sourceArchive(pkg:SourcePackage) {
  const entries:Record<string, Uint8Array> = Object.create(null);
  for (const {path, content} of pkg.files) {
    // A licensed package can also be opened from a user-selected JSON file.
    if (path.split('/').some(part => !part || part === '.' || part === '..') ||
        /[\\:\x00-\x1f]/.test(path) || Object.hasOwn(entries, path)) {
      throw new Error('Invalid source file path.');
    }
    entries[path] = strToU8(content);
  }
  return zipSync(entries, {level:0});
}
