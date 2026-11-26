import {randomBytes} from 'node:crypto';
import {mkdirSync,writeFileSync} from 'node:fs';
import {dirname} from 'node:path';
import {trackerKeyFile} from '../lib/film-tracker-store.ts';

mkdirSync(dirname(trackerKeyFile), {recursive:true,mode:0o700});
try {
  writeFileSync(trackerKeyFile,randomBytes(32).toString('hex')+'\n',{flag:'wx',mode:0o600});
} catch (error) { if (!(error instanceof Error) || !("code" in error) || error.code !== 'EEXIST') throw error; }
console.log('Tracker editor key file: '+trackerKeyFile);
