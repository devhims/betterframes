import assert from 'node:assert/strict';
import {mkdtempSync, rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import path from 'node:path';
import test from 'node:test';
import {trackerStore} from './film-tracker-store.mjs';

test('work on separate films survives other editors, retries and reopening the database', t => {
  const dir = mkdtempSync(path.join(tmpdir(),'film-tracker-'));
  t.after(() => rmSync(dir,{recursive:true,force:true}));
  const file = path.join(dir,'tracker.sqlite');
  const first = trackerStore(file);
  const second = trackerStore(file);
  try {
    first.update(['a','b'],true);
    second.update(['c'],true);
    first.update(['a','b'],true);
    second.update(['b'],false);
    assert.deepEqual(first.working(),['a','c']);
    assert.throws(() => first.update(['d',null],true));
    assert.deepEqual(second.working(),['a','c']);
  } finally {first.close(); second.close();}
  const reopened = trackerStore(file);
  try {assert.deepEqual(reopened.working(),['a','c']);} finally {reopened.close();}
});
