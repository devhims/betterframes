import assert from 'node:assert/strict';
import test from 'node:test';
import reviews from '../data/film-segments.json' with { type: 'json' };
import media from '../data/preview-media.json' with { type: 'json' };
import entries from '../data/pro-previews.json' with { type: 'json' };

test('MWImNn5PkV8 keeps standalone clips aligned with their original film ranges', () => {
  const review = reviews['MWImNn5PkV8'];
  const candidates = review.segments.filter((row) => 'decision' in row && (row.decision === 'Needs refinement' || row.decision === 'Built'));
  const picked = candidates.filter((row) => 'pick' in row && row.pick);
  assert.ok(review.objective && review.editorialPattern);
  assert.ok(picked.length && picked.length < candidates.length);
  const catalog = entries.filter((item) => item.source?.id === 'MWImNn5PkV8');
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

test('verified previews use the reviewed encodes and film timing for campaign-grid-to-portrait-strip', () => {
  {
    const row = reviews['MWImNn5PkV8'].segments.find(r => 'motionReview' in r && 'preview' in r && r.preview === '/components/campaign-grid-to-portrait-strip/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 55);
    assert.equal(row.motionReview.referencePeakFrame, 56);
    assert.equal(media['/component-previews/campaign-grid-to-portrait-strip.mp4'].sha256, 'a2c9bff62a9fba836cfa34866509fe03b3e7fddb9c8e0da26a2f34dce81c55f8');
    assert.equal(media['/component-previews/campaign-grid-to-portrait-strip.png'].sha256, '5e11a46bbffa844e6aaa63f715db25f2889caf3eaa897a5a7ea4e5a9a090b75d');
  }
  {
    const row = reviews['MWImNn5PkV8'].segments.find(r => 'motionReview' in r && 'preview' in r && r.preview === '/components/fixed-artwork-locale-swap/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 1);
    assert.equal(row.motionReview.referencePeakFrame, 4);
    assert.equal(media['/component-previews/fixed-artwork-locale-swap.mp4'].sha256, '76bca95ff044cbbda906898d0ce9622631701bfa20eff7dd03ab364d47df3eeb');
    assert.equal(media['/component-previews/fixed-artwork-locale-swap.png'].sha256, 'ca782fa9b67624ea4ecc44beb58c9c660e9eee7df3ca9ed661cef9a7575cf248');
  }
  {
    const row = reviews['MWImNn5PkV8'].segments.find(r => 'motionReview' in r && 'preview' in r && r.preview === '/components/campaign-formats-to-evidence/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 5);
    assert.equal(row.motionReview.referencePeakFrame, 7);
    assert.equal(media['/component-previews/campaign-formats-to-evidence.mp4'].sha256, 'd44b09305a74bb291db734210f269b65403a3cf2dde19c5264669a9b25ecc899');
    assert.equal(media['/component-previews/campaign-formats-to-evidence.png'].sha256, '28abf93800ed9cfcee7a764632b5b94e676f79df39caefd2cef67db0248994d3');
  }
  {
    const row = reviews['MWImNn5PkV8'].segments.find(r => 'motionReview' in r && 'preview' in r && r.preview === '/components/evidence-pair-to-variant-wall/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 52);
    assert.equal(row.motionReview.referencePeakFrame, 52);
    assert.equal(media['/component-previews/evidence-pair-to-variant-wall.mp4'].sha256, '0e2f66201d780045b9a8adab5fa6dd0e7499ce2a660a3b7d690172018cff1b3e');
    assert.equal(media['/component-previews/evidence-pair-to-variant-wall.png'].sha256, '39463cd780b82d2baa798d632de3b3b572d08cde1e581859436572f420eff07d');
  }
});
