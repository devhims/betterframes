import assert from 'node:assert/strict';
import test from 'node:test';
import reviews from '../data/film-segments.json' with { type: 'json' };
import media from '../data/preview-media.json' with { type: 'json' };
import entries from '../data/pro-previews.json' with { type: 'json' };

test('uouNjFuJ3QU keeps standalone clips aligned with their original film ranges', () => {
  const review = reviews['uouNjFuJ3QU'];
  const candidates = review.segments.filter((row) => 'decision' in row && (row.decision === 'Needs refinement' || row.decision === 'Built'));
  const picked = candidates.filter((row) => 'pick' in row && row.pick);
  assert.ok(review.objective && review.editorialPattern);
  assert.ok(picked.length && picked.length < candidates.length);
  const catalog = entries.filter((item) => item.source?.id === 'uouNjFuJ3QU');
  assert.equal(candidates.length, 4);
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

test('verified previews use the reviewed encodes and film timing for photo-choice-to-exposure', () => {
  {
    const row = reviews['uouNjFuJ3QU'].segments.find(r => 'preview' in r && r.preview === '/components/photo-choice-to-exposure/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 6);
    assert.equal(row.motionReview.referencePeakFrame, 6);
    assert.equal(media['/component-previews/photo-choice-to-exposure.mp4'].sha256, '013f043307c41538997848270649feed622424486b20961830dba909e71504fc');
    assert.equal(media['/component-previews/photo-choice-to-exposure.png'].sha256, 'fa27f2936ae38358e190552e460ffb92afe4e177f9b890ed32aa7c2a5923aa2a');
  }
  {
    const row = reviews['uouNjFuJ3QU'].segments.find(r => 'preview' in r && r.preview === '/components/two-pass-poster-revision/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 102);
    assert.equal(row.motionReview.referencePeakFrame, 175);
    assert.equal(media['/component-previews/two-pass-poster-revision.mp4'].sha256, '002917a2d46c5a9b1b1efa0c55bebc704c9cbb2348f13007f4a62c8890c0265d');
    assert.equal(media['/component-previews/two-pass-poster-revision.png'].sha256, '1980912f7c3231f031dc7828cecf58a55720d86c5a9af74376c3fcc6ef6fa4d5');
  }
  {
    const row = reviews['uouNjFuJ3QU'].segments.find(r => 'preview' in r && r.preview === '/components/document-merge-tray/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 97);
    assert.equal(row.motionReview.referencePeakFrame, 84);
    assert.equal(media['/component-previews/document-merge-tray.mp4'].sha256, '5f3734a281479ab7286dcea58bb9abee00e62edda1482cb74d9387f56a1745d4');
    assert.equal(media['/component-previews/document-merge-tray.png'].sha256, 'b2d74f5977a5b6ed26152e501b402e5d60d68a0754680ce9d85a9c7554af708b');
  }
  {
    const row = reviews['uouNjFuJ3QU'].segments.find(r => 'preview' in r && r.preview === '/components/inline-letter-edit/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 117);
    assert.equal(row.motionReview.referencePeakFrame, 117);
    assert.equal(media['/component-previews/inline-letter-edit.mp4'].sha256, 'b450cdbfae771bcccedd1914b3a5ab958164b92cf9754bc2459ba427fdb61a2b');
    assert.equal(media['/component-previews/inline-letter-edit.png'].sha256, 'eba0d727d9fb1586fca8761104b30ebf913e1dc38254101f45730c68ad7339b8');
  }
});
