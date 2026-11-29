import assert from 'node:assert/strict';
import {test} from 'node:test';
import {strFromU8, unzipSync} from 'fflate';
import {sourceArchive} from './source-archive.ts';

test('the manual download keeps every source file at its original import path', () => {
  const files = [
    {path:'picker.tsx', content:'import {leaf} from "./art/leaf";\nexport default () => leaf;'},
    {path:'art/leaf.ts', content:'export const leaf = "🍃";\n'},
  ];
  const archive = unzipSync(sourceArchive({name:'picker',files}));
  assert.deepEqual(Object.keys(archive).sort(), files.map(file => file.path).sort());
  for (const file of files) assert.equal(strFromU8(archive[file.path]), file.content);
});

test('downloaded packages cannot overwrite a source entry or escape the extraction directory', () => {
  const file = {path:'scene.tsx', content:'export default {}; '};
  for (const path of ['scene.tsx', '../scene.tsx', '/scene.tsx', 'nested/../scene.tsx', 'C:\\scene.tsx']) {
    assert.throws(() => sourceArchive({name:'scene',files:[file,{...file,path}]}), /source file path/);
  }
});
