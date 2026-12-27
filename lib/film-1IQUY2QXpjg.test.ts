import assert from 'node:assert/strict';
import test from 'node:test';
import reviews from '../data/film-segments.json' with { type: 'json' };
import media from '../data/preview-media.json' with { type: 'json' };
import entries from '../data/pro-previews.json' with { type: 'json' };

test('1IQUY2QXpjg keeps standalone clips aligned with their original film ranges', () => {
  const review = reviews['1IQUY2QXpjg'];
  const candidates = review.segments.filter((row) => 'decision' in row && (row.decision === 'Needs refinement' || row.decision === 'Built'));
  const picked = candidates.filter((row) => 'pick' in row && row.pick);
  assert.ok(review.objective && review.editorialPattern);
  assert.ok(picked.length && picked.length < candidates.length);
  const catalog = entries.filter((item) => item.source?.id === '1IQUY2QXpjg');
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

test('verified previews use the reviewed encodes and film timing for orbital-beacon-handoff', () => {
  {
    const row = reviews['1IQUY2QXpjg'].segments.find(r => 'preview' in r && r.preview === '/components/orbital-beacon-handoff/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 84);
    assert.equal(row.motionReview.referencePeakFrame, 84);
    assert.equal(media['/component-previews/orbital-beacon-handoff.mp4'].sha256, '4b05d59bb5cf96c28ecf5e9db25e6c593afe3c51c3b7751014dc99e6b65ba8f0');
    assert.equal(media['/component-previews/orbital-beacon-handoff.png'].sha256, '3f8e91158de6ec2d84c6990b0b0dd1cab45b8153bd90ef8c4dc1780b64d68cca');
    assert.equal(row.motionReview.previousMotionGap, 2.196);
    assert.equal(row.motionReview.comparedFrames, 118);
    assert.equal(row.motionReview.loopFrames, 0);
    assert.equal(row.motionReview.deliveryFrames, 118);
    assert.equal(row.motionReview.revisedMotionGap, 1.931);
    assert.equal(row.note, "Filled the orbital disc and widened its pulse and final expansion.");
  }
  {
    const row = reviews['1IQUY2QXpjg'].segments.find(r => 'preview' in r && r.preview === '/components/version-panel-comparison/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 26);
    assert.equal(row.motionReview.referencePeakFrame, 138);
    assert.equal(media['/component-previews/version-panel-comparison.mp4'].sha256, '522c5c2005c1ef8343c637b4f6373a23d9fe8f2ed2ad3ba44f5e3c30e544d28c');
    assert.equal(media['/component-previews/version-panel-comparison.png'].sha256, 'ba2a4f60bac253327cac0dcbfd3c16d0b6dbb41fe3767b850c7b96d29c2e749d');
    assert.equal(row.motionReview.previousMotionGap, 1.405);
    assert.equal(row.motionReview.comparedFrames, 148);
    assert.equal(row.motionReview.loopFrames, 0);
    assert.equal(row.motionReview.deliveryFrames, 148);
    assert.equal(row.motionReview.revisedMotionGap, 1.276);
    assert.equal(row.note, "Retimed the incoming panel and gave its actions a distinct editable accent.");
  }
  {
    const row = reviews['1IQUY2QXpjg'].segments.find(r => 'preview' in r && r.preview === '/components/prompt-to-layered-app/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 209);
    assert.equal(row.motionReview.referencePeakFrame, 207);
    assert.equal(media['/component-previews/prompt-to-layered-app.mp4'].sha256, 'e66fdacf7ce87a020a5c749273d87f27fadaa9df17d47b6dc4232222dbbe0ef0');
    assert.equal(media['/component-previews/prompt-to-layered-app.png'].sha256, 'ae59cd4850319b596c19a41c7f8a4bad9f3207f8f31a3f52ee026861052a1ba0');
    assert.equal(row.motionReview.previousMotionGap, 1.778);
    assert.equal(row.motionReview.comparedFrames, 213);
    assert.equal(row.motionReview.loopFrames, 0);
    assert.equal(row.motionReview.deliveryFrames, 213);
    assert.equal(row.motionReview.revisedMotionGap, 1.778);
    assert.equal(row.note, "Replaced flat side blocks with softened dashboard copies and delayed layer separation.");
  }
  {
    const row = reviews['1IQUY2QXpjg'].segments.find(r => 'preview' in r && r.preview === '/components/testimonial-margin-wall/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 5);
    assert.equal(row.motionReview.referencePeakFrame, 5);
    assert.equal(media['/component-previews/testimonial-margin-wall.mp4'].sha256, '58d045d3b9ddc0374740d083ea3475ec2aa83b0cf864e3b9a14d341255a0561b');
    assert.equal(media['/component-previews/testimonial-margin-wall.png'].sha256, '99552b8c55f70dc1b833432b8cbdfa4a0dbfb641acdd50475ee4d4ce99667804');
    assert.equal(row.motionReview.previousMotionGap, 0.841);
    assert.equal(row.motionReview.comparedFrames, 100);
    assert.equal(row.motionReview.loopFrames, 0);
    assert.equal(row.motionReview.deliveryFrames, 100);
    assert.equal(row.motionReview.revisedMotionGap, 0.81);
    assert.equal(row.note, "Revealed the card details after the blank cards and widened the centre line.");
  }
});
