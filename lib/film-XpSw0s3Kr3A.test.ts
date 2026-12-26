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
    assert.equal(media['/component-previews/wire-digits-to-docked-readout.mp4'].sha256, '7e6f36cb5f1c41853844db5251b418d90e9a8056619b88c2640007cf3467379b');
    assert.equal(media['/component-previews/wire-digits-to-docked-readout.png'].sha256, '54594b4b6c65b3dacd99bce5888db4b61259f7a95e87e9599b88cf1019d25a81');
    assert.equal(row.motionReview.previousMotionGap, 1.945);
    assert.equal(row.motionReview.comparedFrames, 234);
    assert.equal(row.motionReview.loopFrames, 0);
    assert.equal(row.motionReview.deliveryFrames, 234);
    assert.equal(row.motionReview.revisedMotionGap, 1.68);
    assert.equal(row.note, "Watch the opening squeeze and the discrete values at frame 100 before the digits dock.");
  }
  {
    const row = reviews['XpSw0s3Kr3A'].segments.find(r => 'preview' in r && r.preview === '/components/selected-swatch-to-tonal-scale/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 41);
    assert.equal(row.motionReview.referencePeakFrame, 41);
    assert.equal(media['/component-previews/selected-swatch-to-tonal-scale.mp4'].sha256, '8a3a86f59f13d0833a7acaaf8f38833e42e1172d0ee706ad8236962a092e3130');
    assert.equal(media['/component-previews/selected-swatch-to-tonal-scale.png'].sha256, '9a9f5e38f802f9a000ad803c1c5be790b4180245d0196169f4eabc5a20e572aa');
    assert.equal(row.motionReview.previousMotionGap, 0.384);
    assert.equal(row.motionReview.comparedFrames, 137);
    assert.equal(row.motionReview.loopFrames, 0);
    assert.equal(row.motionReview.deliveryFrames, 137);
    assert.equal(row.motionReview.revisedMotionGap, 0.345);
    assert.equal(row.note, "The colour sweep travels outwards from the selection before a staggered tonal wave.");
  }
  {
    const row = reviews['XpSw0s3Kr3A'].segments.find(r => 'preview' in r && r.preview === '/components/resize-controls-into-quick-panel/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 212);
    assert.equal(row.motionReview.referencePeakFrame, 212);
    assert.equal(media['/component-previews/resize-controls-into-quick-panel.mp4'].sha256, '60e3420b70e4ac3ad3e70e3209740560db6103aa010b12774fe317fd7348040c');
    assert.equal(media['/component-previews/resize-controls-into-quick-panel.png'].sha256, 'd5b269cdfeefe624a0d22891e493d044400b5e03b5e6f1f2a579a06685461ccc');
    assert.equal(row.motionReview.previousMotionGap, 0.381);
    assert.equal(row.motionReview.comparedFrames, 214);
    assert.equal(row.motionReview.loopFrames, 0);
    assert.equal(row.motionReview.deliveryFrames, 214);
    assert.equal(row.motionReview.revisedMotionGap, 0.457);
    assert.equal(row.note, "The panel arrives after the three controls. Grid cells stay clear for the card, button and pill.");
  }
  {
    const row = reviews['XpSw0s3Kr3A'].segments.find(r => 'preview' in r && r.preview === '/components/night-surface-to-deeper-black/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 125);
    assert.equal(row.motionReview.referencePeakFrame, 126);
    assert.equal(media['/component-previews/night-surface-to-deeper-black.mp4'].sha256, '675841ab8b79ee971ca17771043f7b896052a8765dd993c3060486bf17d0b2aa');
    assert.equal(media['/component-previews/night-surface-to-deeper-black.png'].sha256, '8b44f14c5fb7f8341fa51a1b7a0f188f60b1ad19e68ad3a0974289039b976ae3');
    assert.equal(row.motionReview.previousMotionGap, 0.646);
    assert.equal(row.motionReview.comparedFrames, 129);
    assert.equal(row.motionReview.loopFrames, 0);
    assert.equal(row.motionReview.deliveryFrames, 129);
    assert.equal(row.motionReview.revisedMotionGap, 0.742);
    assert.equal(row.note, "The deeper surface follows the chosen theme. The settings and information views cut at frames 86 and 106.");
  }
  {
    const row = reviews['XpSw0s3Kr3A'].segments.find(r => 'preview' in r && r.preview === '/components/analysis-budget-to-activity-badge/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 87);
    assert.equal(row.motionReview.referencePeakFrame, 87);
    assert.equal(media['/component-previews/analysis-budget-to-activity-badge.mp4'].sha256, 'c6f6a8a6f0fe2a5bed5c13a3302f5a53c0e226303b3b21be981151cb179c020c');
    assert.equal(media['/component-previews/analysis-budget-to-activity-badge.png'].sha256, '0b3354199867a4cc37da3c66cd3b54a508f30b7a1c393d1456de8ca042cc15e9');
    assert.equal(row.motionReview.previousMotionGap, 0.73);
    assert.equal(row.motionReview.comparedFrames, 213);
    assert.equal(row.motionReview.loopFrames, 0);
    assert.equal(row.motionReview.deliveryFrames, 213);
    assert.equal(row.motionReview.revisedMotionGap, 0.863);
    assert.equal(row.note, "Cost clears the action button. The opaque notice moves separately from the badge, which resolves to a bar by frame 200.");
  }
  {
    const row = reviews['XpSw0s3Kr3A'].segments.find(r => 'preview' in r && r.preview === '/components/usage-line-to-share-steps/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 49);
    assert.equal(row.motionReview.referencePeakFrame, 49);
    assert.equal(media['/component-previews/usage-line-to-share-steps.mp4'].sha256, '579b1dc31226bbfff666bd30bdd2a4d10ae7f51ab93344fbb49aab4cb5e5fd38');
    assert.equal(media['/component-previews/usage-line-to-share-steps.png'].sha256, 'c7140dec2cd6aad95fb0a48e1c87e1cdafa8dca3412e48ecbad7d6ff799c1630');
    assert.equal(row.motionReview.previousMotionGap, 0.251);
    assert.equal(row.motionReview.comparedFrames, 108);
    assert.equal(row.motionReview.loopFrames, 0);
    assert.equal(row.motionReview.deliveryFrames, 108);
    assert.equal(row.motionReview.revisedMotionGap, 0.213);
    assert.equal(row.note, "Each row counts towards its own share of the total. A dotted chart and period selector follow the phone cut.");
  }
});
