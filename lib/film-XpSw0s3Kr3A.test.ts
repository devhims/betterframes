import assert from 'node:assert/strict';
import test from 'node:test';
import reviews from '../data/film-segments.json' with { type: 'json' };
import media from '../data/preview-media.json' with { type: 'json' };
import entries from '../data/pro-previews.json' with { type: 'json' };

test('XpSw0s3Kr3A keeps standalone clips aligned with their original film ranges', () => {
  const review = reviews['XpSw0s3Kr3A'];
  const candidates = review.segments.filter((row) => 'decision' in row && (row.decision === 'Needs refinement' || row.decision === 'Built'));
  const picked = candidates.filter((row) => 'pick' in row && row.pick);
  assert.ok(review.objective && review.editorialPattern);
  assert.ok(picked.length && picked.length < candidates.length);
  const catalog = entries.filter((item) => item.source?.id === 'XpSw0s3Kr3A');
  assert.equal(candidates.length, 6);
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

test('verified previews use the reviewed encodes and film timing for wire-digits-to-docked-readout', () => {
  {
    const row = reviews['XpSw0s3Kr3A'].segments.find(r => 'preview' in r && r.preview === '/components/wire-digits-to-docked-readout/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 129);
    assert.equal(row.motionReview.referencePeakFrame, 71);
    assert.equal(media['/component-previews/wire-digits-to-docked-readout.mp4'].sha256, '4e34cf798b82888cfeb5ec3c628624fbc3dd2a9009cb937329929ca09693a8a6');
    assert.equal(media['/component-previews/wire-digits-to-docked-readout.png'].sha256, 'b1f8261118601f9de037e7d9f5e682bca9cd4942ad1bf0cb2357ef2ef911de61');
  }
  {
    const row = reviews['XpSw0s3Kr3A'].segments.find(r => 'preview' in r && r.preview === '/components/selected-swatch-to-tonal-scale/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 41);
    assert.equal(row.motionReview.referencePeakFrame, 41);
    assert.equal(media['/component-previews/selected-swatch-to-tonal-scale.mp4'].sha256, '0bb249ee3a540bf05e869e814f845bde3f041f29154620f6836bdc020f13987a');
    assert.equal(media['/component-previews/selected-swatch-to-tonal-scale.png'].sha256, '3e5a07da47fa609f3c0e0a0f7a89159016ceaa73699b6e32b9089ac02f73b3c7');
  }
  {
    const row = reviews['XpSw0s3Kr3A'].segments.find(r => 'preview' in r && r.preview === '/components/resize-controls-into-quick-panel/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 212);
    assert.equal(row.motionReview.referencePeakFrame, 212);
    assert.equal(media['/component-previews/resize-controls-into-quick-panel.mp4'].sha256, '27cd2ac393e62116ea39c42be6097fc25da62804231e125536d77480c41a6445');
    assert.equal(media['/component-previews/resize-controls-into-quick-panel.png'].sha256, '0d80e92be58dac8998bc6c7ef12eae4b6d69e8c49a7624b34f7fcbacd9a26066');
  }
  {
    const row = reviews['XpSw0s3Kr3A'].segments.find(r => 'preview' in r && r.preview === '/components/night-surface-to-deeper-black/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 123);
    assert.equal(row.motionReview.referencePeakFrame, 126);
    assert.equal(media['/component-previews/night-surface-to-deeper-black.mp4'].sha256, 'a9865c5b5d45d7abd4493f11215be51c698e7a49808743f1705aafdfadee4291');
    assert.equal(media['/component-previews/night-surface-to-deeper-black.png'].sha256, '6ec0d47d98510e92fe2266fbda62ba4aae5fd26d67f972c4afc60d195dd58967');
    assert.equal(row.note, "The settings surface dims into the darker display. The mode label responds to the mixed switch color.");
  }
  {
    const row = reviews['XpSw0s3Kr3A'].segments.find(r => 'preview' in r && r.preview === '/components/analysis-budget-to-activity-badge/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 87);
    assert.equal(row.motionReview.referencePeakFrame, 87);
    assert.equal(media['/component-previews/analysis-budget-to-activity-badge.mp4'].sha256, 'bdab81889ea8da5808a2a1cb739a3472ea9de47cddc2dc574e75be8869a2d3a5');
    assert.equal(media['/component-previews/analysis-budget-to-activity-badge.png'].sha256, 'd2e75459a094d11adbbb7c67995a5aab79541ce4fbf6634bdd7598222ada9cea');
  }
  {
    const row = reviews['XpSw0s3Kr3A'].segments.find(r => 'preview' in r && r.preview === '/components/usage-line-to-share-steps/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 49);
    assert.equal(row.motionReview.referencePeakFrame, 49);
    assert.equal(media['/component-previews/usage-line-to-share-steps.mp4'].sha256, 'a84ef446fa9975f93feff3e524fd9f81745a549b027e0be0a30268939c3ae79f');
    assert.equal(media['/component-previews/usage-line-to-share-steps.png'].sha256, 'f8acb2c6442dbc40df505fb93527d4ef5833e702c33c42237bf8a8a0b9b2c471');
  }
});
