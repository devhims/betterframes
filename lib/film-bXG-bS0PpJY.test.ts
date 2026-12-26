import assert from 'node:assert/strict';
import test from 'node:test';
import reviews from '../data/film-segments.json' with { type: 'json' };
import media from '../data/preview-media.json' with { type: 'json' };
import entries from '../data/pro-previews.json' with { type: 'json' };

test('bXG-bS0PpJY keeps standalone clips aligned with their original film ranges', () => {
  const review = reviews['bXG-bS0PpJY'];
  const candidates = review.segments.filter((row) => 'decision' in row && (row.decision === 'Needs refinement' || row.decision === 'Built'));
  const picked = candidates.filter((row) => 'pick' in row && row.pick);
  assert.ok(review.objective && review.editorialPattern);
  assert.ok(picked.length && picked.length < candidates.length);
  const catalog = entries.filter((item) => item.source?.id === 'bXG-bS0PpJY');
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

test('verified previews use the reviewed encodes and film timing', () => {
  {
    const row = reviews['bXG-bS0PpJY'].segments.find(r => 'preview' in r && r.preview === '/components/phrase-with-moving-audio-envelope/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 14);
    assert.equal(row.motionReview.referencePeakFrame, 11);
    assert.equal(media['/component-previews/phrase-with-moving-audio-envelope.mp4'].sha256, 'ee153d8686ac559970d8e146c0bbb054b8962be006738f340ed920919b16be4b');
    assert.equal(media['/component-previews/phrase-with-moving-audio-envelope.png'].sha256, 'b6fe635af6a8626fac28f378edbf57c656b94306adcf3dcfb55504dbb572c745');
    assert.equal(row.motionReview.previousMotionGap, 0.703);
    assert.equal(row.motionReview.comparedFrames, 43);
    assert.equal(row.motionReview.loopFrames, 0);
    assert.equal(row.motionReview.deliveryFrames, 43);
    assert.equal(row.motionReview.revisedMotionGap, 0.648);
    assert.equal(row.note, "The phrase follows a filled waveform with a burst near frame 18. The default is synthetic and supplied samples drive their own peaks.");
  }
});

test('verified previews use the reviewed encodes and film timing for product-name-reel-and-preview', () => {
  {
    const row = reviews['bXG-bS0PpJY'].segments.find(r => 'motionReview' in r && 'preview' in r && r.preview === '/components/product-name-reel-and-preview/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 72);
    assert.equal(row.motionReview.referencePeakFrame, 43);
    assert.equal(media['/component-previews/product-name-reel-and-preview.mp4'].sha256, 'c0b9a68d06d880dbba91c8b7f3dcd448e8edeeb15d0878dfdadcf40fe574bd50');
    assert.equal(media['/component-previews/product-name-reel-and-preview.png'].sha256, '2f380c6bddeabe6f6eb8f9af20910ee132a14b444caa7ea30bf53ce154f9c3c1');
    assert.equal(row.motionReview.previousMotionGap, 0.992);
    assert.equal(row.motionReview.comparedFrames, 74);
    assert.equal(row.motionReview.loopFrames, 0);
    assert.equal(row.motionReview.deliveryFrames, 74);
    assert.equal(row.motionReview.revisedMotionGap, 0.957);
    assert.equal(row.note, "The reel snaps to individual names and holds the selected product in view.");
  }
  {
    const row = reviews['bXG-bS0PpJY'].segments.find(r => 'motionReview' in r && 'preview' in r && r.preview === '/components/release-cards-gather-into-cart/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 63);
    assert.equal(row.motionReview.referencePeakFrame, 65);
    assert.equal(media['/component-previews/release-cards-gather-into-cart.mp4'].sha256, '4b4df8e1449117849b9e1acaf1a9e184f33d7ca834204fcb056df1acf94e69c7');
    assert.equal(media['/component-previews/release-cards-gather-into-cart.png'].sha256, 'a58949df3d1d044fc707fa11347dd0eab8b8112e3a65f2ebc84e54f792f4e074');
    assert.equal(row.motionReview.previousMotionGap, 1.285);
    assert.equal(row.motionReview.comparedFrames, 95);
    assert.equal(row.motionReview.loopFrames, 0);
    assert.equal(row.motionReview.deliveryFrames, 95);
    assert.equal(row.motionReview.revisedMotionGap, 1.697);
    assert.equal(row.note, "Each caption writes on separately. Cards stay visible until reaching the reacting cart.");
  }
  {
    const row = reviews['bXG-bS0PpJY'].segments.find(r => 'motionReview' in r && 'preview' in r && r.preview === '/components/completed-periods-to-reward-voucher/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 109);
    assert.equal(row.motionReview.referencePeakFrame, 109);
    assert.equal(media['/component-previews/completed-periods-to-reward-voucher.mp4'].sha256, '25200dd95e9500be04a9ef21edacbc7cb485f75e8e7962ad17748c1244277225');
    assert.equal(media['/component-previews/completed-periods-to-reward-voucher.png'].sha256, 'bce4a703e81e12e10a24d8b9e3b57231babcb4bc164f3d1be1e15552b3a7663a');
    assert.equal(row.motionReview.previousMotionGap, 0.552);
    assert.equal(row.motionReview.comparedFrames, 110);
    assert.equal(row.motionReview.loopFrames, 0);
    assert.equal(row.motionReview.deliveryFrames, 110);
    assert.equal(row.motionReview.revisedMotionGap, 0.538);
    assert.equal(row.note, "Checked tiles scale into place and stay solid during the collapse. The amount counts up as the voucher lands.");
  }
  {
    const row = reviews['bXG-bS0PpJY'].segments.find(r => 'motionReview' in r && 'preview' in r && r.preview === '/components/fixed-voucher-over-scrolling-catalog/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 1);
    assert.equal(row.motionReview.referencePeakFrame, 2);
    assert.equal(media['/component-previews/fixed-voucher-over-scrolling-catalog.mp4'].sha256, '7f3bb88c6c5ceeb32f32278193bd7cdea2b18373a8a4c22dd30251d27c34d611');
    assert.equal(media['/component-previews/fixed-voucher-over-scrolling-catalog.png'].sha256, '0f7d5c30a15e2d2ffa6570fc8e8cf4263921854b8ed4c80d2df8d32caa4f1aaa');
    assert.equal(row.motionReview.previousMotionGap, 3.587);
    assert.equal(row.motionReview.comparedFrames, 48);
    assert.equal(row.motionReview.loopFrames, 0);
    assert.equal(row.motionReview.deliveryFrames, 48);
    assert.equal(row.motionReview.revisedMotionGap, 3.576);
    assert.equal(row.note, "The catalogue starts quickly and drifts behind the lower voucher. Each product can carry a price and description.");
  }
  {
    const row = reviews['bXG-bS0PpJY'].segments.find(r => 'motionReview' in r && 'preview' in r && r.preview === '/components/tool-purchase-pause-and-credit/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 135);
    assert.equal(row.motionReview.referencePeakFrame, 135);
    assert.equal(media['/component-previews/tool-purchase-pause-and-credit.mp4'].sha256, 'e979db1f43aad0557f52f8e361065c5e5715d1ab78758b0b3b83f89d1f8c7176');
    assert.equal(media['/component-previews/tool-purchase-pause-and-credit.png'].sha256, '2b3a88892a5787aaf298efcc4aec695407be96591985b0ef3473be531dc73723');
    assert.equal(row.motionReview.previousMotionGap, 0.675);
    assert.equal(row.motionReview.comparedFrames, 253);
    assert.equal(row.motionReview.loopFrames, 0);
    assert.equal(row.motionReview.deliveryFrames, 253);
    assert.equal(row.motionReview.revisedMotionGap, 0.701);
    assert.equal(row.note, "The selected tool enters a scan-line pause. The symbol clears before the voucher lands over the defocused page.");
  }
});
