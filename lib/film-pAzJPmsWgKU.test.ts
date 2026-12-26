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
    assert.equal(media['/component-previews/capture-pulse-to-saved-poster.mp4'].sha256, 'e3bc5e6bf4cf774514c2ded8a7136e679b15a56515a075c914bfdec3fc0b189f');
    assert.equal(media['/component-previews/capture-pulse-to-saved-poster.png'].sha256, '3fea543df8a1fc70a3666e5482ae79c87572c9359be4590afd2b9c4cd102748a');
    assert.equal(row.motionReview.previousMotionGap, 2.169);
    assert.equal(row.motionReview.comparedFrames, 264);
    assert.equal(row.motionReview.loopFrames, 0);
    assert.equal(row.motionReview.deliveryFrames, 264);
    assert.equal(row.motionReview.revisedMotionGap, 2.366);
    assert.equal(row.note, "A single poster fills the opening photo, clears the note bar and moves to the lower right.");
  }
  {
    const row = reviews['pAzJPmsWgKU'].segments.find(r => 'preview' in r && r.preview === '/components/saved-capture-to-named-collection/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 120);
    assert.equal(row.motionReview.referencePeakFrame, 123);
    assert.equal(media['/component-previews/saved-capture-to-named-collection.mp4'].sha256, '4b734ca48ee7c675fb4ef5ffd022a39a3386d660a40ce3739789bd05e18818cb');
    assert.equal(media['/component-previews/saved-capture-to-named-collection.png'].sha256, 'b127313f97495cccde9181ea26d81467c77893cc9f88b08dd96730f1a8688344');
    assert.equal(row.motionReview.previousMotionGap, 2.601);
    assert.equal(row.motionReview.comparedFrames, 196);
    assert.equal(row.motionReview.loopFrames, 0);
    assert.equal(row.motionReview.deliveryFrames, 196);
    assert.equal(row.motionReview.revisedMotionGap, 2.602);
    assert.equal(row.note, "The placeholder gives way to a caret and an inline tag. Confirmation clears before the bar closes.");
  }
  {
    const row = reviews['pAzJPmsWgKU'].segments.find(r => 'preview' in r && r.preview === '/components/hold-to-record-a-field-memo/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 150);
    assert.equal(row.motionReview.referencePeakFrame, 150);
    assert.equal(media['/component-previews/hold-to-record-a-field-memo.mp4'].sha256, '6ffd96867f7b754bbab9f63c1e6b8c9e70a27e8d701cf9ac6a44279583b120f5');
    assert.equal(media['/component-previews/hold-to-record-a-field-memo.png'].sha256, '627155f1760f184571d71de4c1a89be6284d3f5f51c05ad3791c9b755edf977b');
    assert.equal(row.motionReview.previousMotionGap, 0.846);
    assert.equal(row.motionReview.comparedFrames, 451);
    assert.equal(row.motionReview.loopFrames, 0);
    assert.equal(row.motionReview.deliveryFrames, 451);
    assert.equal(row.motionReview.revisedMotionGap, 1.039);
    assert.equal(row.note, "The button meets the side of the phone. The recording runs to six seconds and lifts into the saved state.");
  }
  {
    const row = reviews['pAzJPmsWgKU'].segments.find(r => 'preview' in r && r.preview === '/components/saved-poster-to-event-checklist/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 153);
    assert.equal(row.motionReview.referencePeakFrame, 98);
    assert.equal(media['/component-previews/saved-poster-to-event-checklist.mp4'].sha256, 'e387f51c02e00abf175dcd2471ce0491b24c82fea0147116cf187175d6723539');
    assert.equal(media['/component-previews/saved-poster-to-event-checklist.png'].sha256, 'e3d4a46be2013fec13308307188dda1d29347b47c0c46743e9ead3668d95fca3');
    assert.equal(row.motionReview.previousMotionGap, 0.309);
    assert.equal(row.motionReview.comparedFrames, 205);
    assert.equal(row.motionReview.loopFrames, 0);
    assert.equal(row.motionReview.deliveryFrames, 205);
    assert.equal(row.motionReview.revisedMotionGap, 0.453);
    assert.equal(row.note, "The summary and scrolling capture strip yield to the selected checklist, then cut back at frame 153.");
  }
  {
    const row = reviews['pAzJPmsWgKU'].segments.find(r => 'preview' in r && r.preview === '/components/completed-reminder-to-next-due/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 18);
    assert.equal(row.motionReview.referencePeakFrame, 17);
    assert.equal(media['/component-previews/completed-reminder-to-next-due.mp4'].sha256, '6f6ac4ca680bbd2b8091f5bc57dd495e2e24726e285593c1f8bde5f06304a322');
    assert.equal(media['/component-previews/completed-reminder-to-next-due.png'].sha256, '03a652ecbedbe3319961883fdbf2dbca3c905a8c6ae75e1e71e7d72d2fe0c196');
    assert.equal(row.motionReview.previousMotionGap, 0.927);
    assert.equal(row.motionReview.comparedFrames, 144);
    assert.equal(row.motionReview.loopFrames, 0);
    assert.equal(row.motionReview.deliveryFrames, 144);
    assert.equal(row.motionReview.revisedMotionGap, 0.903);
    assert.equal(row.note, "The completed row clears before the remaining reminders move up below the photograph.");
  }
});
