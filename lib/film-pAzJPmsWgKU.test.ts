import assert from 'node:assert/strict';
import test from 'node:test';
import reviews from '../data/film-segments.json' with { type: 'json' };
import media from '../data/preview-media.json' with { type: 'json' };
import entries from '../data/pro-previews.json' with { type: 'json' };

test('pAzJPmsWgKU keeps standalone clips aligned with their original film ranges', () => {
  const review = reviews['pAzJPmsWgKU'];
  const candidates = review.segments.filter((row) => 'decision' in row && (row.decision === 'Needs refinement' || row.decision === 'Built'));
  const picked = candidates.filter((row) => 'pick' in row && row.pick);
  assert.ok(review.objective && review.editorialPattern);
  assert.ok(picked.length && picked.length < candidates.length);
  const catalog = entries.filter((item) => item.source?.id === 'pAzJPmsWgKU');
  assert.equal(candidates.length, 5);
  assert.equal(new Set(candidates.map((row) => 'preview' in row && row.preview)).size, candidates.length);
  for (const row of candidates) {
    assert.ok('motionReview' in row && row.motionReview);
    const m = row.motionReview;
    assert.equal(m.comparedFrames + m.loopFrames, m.sourceEndFrame - m.sourceStartFrame + 1);
    assert.ok(m.loopFrames >= 0 && m.componentPeakFrame < m.comparedFrames);
    assert.ok(m.revisedMotionGap >= 0 && m.revisedMotionGap < m.baselineMotionGap);
    assert.ok(m.largestMotionGap >= m.revisedMotionGap && m.largestMotionGap <= 255);
    assert.ok(m.comparedFrames > 0 && m.comparedFrames <= m.sourceEndFrame - m.sourceStartFrame + 1);
    assert.ok(m.largestChangeDifferenceFrame >= 0 && m.largestChangeDifferenceFrame < m.comparedFrames);
    assert.equal(m.sourceStartFrame, Math.round(row.start * review.fps));
    assert.ok('preview' in row && row.preview);
    const entry = catalog.find((item) => item.preview === row.preview);
    assert.ok(entry, row.name);
    const source = entry.source;
    assert.ok(
      source && typeof source.startSeconds === 'number' && typeof source.endSeconds === 'number'
    );
    assert.ok(Math.abs(row.start - source.startSeconds) * review.fps < 0.51, row.name);
    assert.ok(Math.abs(row.end - source.endSeconds) * review.fps < 0.51, row.name);
    for (const path of [entry.clip, entry.poster]) {
      const file = media[path];
      assert.ok(file && file.url.endsWith('.' + file.sha256.slice(0, 20) + path.slice(-4)), path);
    }
    assert.equal(media[entry.clip].frames, entry.frames);
    assert.ok(Math.abs(media[entry.clip].fps - entry.fps) < 0.001);
  }
});

test('verified previews use the reviewed encodes and film timing for capture-pulse-to-saved-poster', () => {
  {
    const row = reviews['pAzJPmsWgKU'].segments.find(r => 'preview' in r && r.preview === '/components/capture-pulse-to-saved-poster/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 4);
    assert.equal(row.motionReview.referencePeakFrame, 4);
    assert.equal(media['/component-previews/capture-pulse-to-saved-poster.mp4'].sha256, '0d5e67f0f03e4a06c93211973f0cb55d5c249abbe3a536cbc8a2539bfc39afde');
    assert.equal(media['/component-previews/capture-pulse-to-saved-poster.png'].sha256, 'e8ced95511c8f1a5b49c85436e159d8a05c50fd911b855baf756d8fbdafeffff');
    assert.equal(row.note, "The poster title and venue stay inside the tightening camera mask through the shutter transition.");
  }
  {
    const row = reviews['pAzJPmsWgKU'].segments.find(r => 'preview' in r && r.preview === '/components/saved-capture-to-named-collection/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 120);
    assert.equal(row.motionReview.referencePeakFrame, 123);
    assert.equal(media['/component-previews/saved-capture-to-named-collection.mp4'].sha256, '76bee47649efae67873613b16c5aa3fdd6597f1b471a8d58fd40bea174dc69c7');
    assert.equal(media['/component-previews/saved-capture-to-named-collection.png'].sha256, '719209680635ccbd765da1e25f70d3992fc4921ff508ab20fbcbf54bc5d97994');
  }
  {
    const row = reviews['pAzJPmsWgKU'].segments.find(r => 'preview' in r && r.preview === '/components/hold-to-record-a-field-memo/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 150);
    assert.equal(row.motionReview.referencePeakFrame, 150);
    assert.equal(media['/component-previews/hold-to-record-a-field-memo.mp4'].sha256, '0c8affa0bab539ab8aee508cce7c9881e66f6e77362f6d178b167186c15b6a65');
    assert.equal(media['/component-previews/hold-to-record-a-field-memo.png'].sha256, 'ddaedce4c9e142ee1c205c31f3292c52038d1d4202689c25bf2fe8051ee44e3a');
  }
  {
    const row = reviews['pAzJPmsWgKU'].segments.find(r => 'preview' in r && r.preview === '/components/saved-poster-to-event-checklist/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 99);
    assert.equal(row.motionReview.referencePeakFrame, 98);
    assert.equal(media['/component-previews/saved-poster-to-event-checklist.mp4'].sha256, 'f47de8046a1fbaba68a3e0a96d0ec100c26d08ce2f85391bc8a0bd806c2d2652');
    assert.equal(media['/component-previews/saved-poster-to-event-checklist.png'].sha256, '3f4bdeefc1b2a32b12f4a785c2d66e71c10d5a70f458b1ca2b8b929f635f60db');
  }
  {
    const row = reviews['pAzJPmsWgKU'].segments.find(r => 'preview' in r && r.preview === '/components/completed-reminder-to-next-due/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 17);
    assert.equal(row.motionReview.referencePeakFrame, 17);
    assert.equal(media['/component-previews/completed-reminder-to-next-due.mp4'].sha256, '1b2e5243af2719998b43db05f0433e8a45548786914ed292be96d83d7a9bb97d');
    assert.equal(media['/component-previews/completed-reminder-to-next-due.png'].sha256, 'c70a9b295cb26d2a98aa37f7e9b7b75fe82911221d3d0c3e8809a6a6d515e2b3');
  }
});
