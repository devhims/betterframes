import assert from 'node:assert/strict';
import test from 'node:test';
import reviews from '../data/film-segments.json' with { type: 'json' };
import media from '../data/preview-media.json' with { type: 'json' };
import entries from '../data/pro-previews.json' with { type: 'json' };

test('sFP0JFVk6vs keeps standalone clips aligned with their original film ranges', () => {
  const review = reviews['sFP0JFVk6vs'];
  const candidates = review.segments.filter((row) => 'decision' in row && (row.decision === 'Needs refinement' || row.decision === 'Built'));
  const picked = candidates.filter((row) => 'pick' in row && row.pick);
  assert.ok(review.objective && review.editorialPattern);
  assert.ok(picked.length && picked.length < candidates.length);
  const catalog = entries.filter((item) => item.source?.id === 'sFP0JFVk6vs');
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

test('verified previews use the reviewed encodes and film timing for selection-to-bold-toolbar', () => {
  {
    const row = reviews['sFP0JFVk6vs'].segments.find(r => 'motionReview' in r && 'preview' in r && r.preview === '/components/selection-to-bold-toolbar/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 2);
    assert.equal(row.motionReview.referencePeakFrame, 40);
    assert.equal(media['/component-previews/selection-to-bold-toolbar.mp4'].sha256, '23414aa1380d3dff8865eb6424be6a1308b23bad283e9e7fe514063fd3a309db');
    assert.equal(media['/component-previews/selection-to-bold-toolbar.png'].sha256, '404f96495cf33e76989dd37eeabb6a825fc44d451a2fb3c790632415e4812a80');
    assert.equal(row.motionReview.previousMotionGap, 1.777);
    assert.equal(row.motionReview.comparedFrames, 72);
    assert.equal(row.motionReview.loopFrames, 0);
    assert.equal(row.motionReview.deliveryFrames, 72);
    assert.equal(row.motionReview.revisedMotionGap, 1.294);
    assert.equal(row.note, "Adjusted the opening drift, held the selection after bolding and accelerated the exit over the cropped paragraph.");
  }
  {
    const row = reviews['sFP0JFVk6vs'].segments.find(r => 'motionReview' in r && 'preview' in r && r.preview === '/components/brand-swatch-coordinate-grid/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 4);
    assert.equal(row.motionReview.referencePeakFrame, 4);
    assert.equal(media['/component-previews/brand-swatch-coordinate-grid.mp4'].sha256, '5541a04ef7930362a0f751125235aa9419502000b3184ae4ab28677d39513d3b');
    assert.equal(media['/component-previews/brand-swatch-coordinate-grid.png'].sha256, '2345bbdad305983e7f759e7da12abbc2b0204d70b3e0aeb9eab9c29eecfacc37');
    assert.equal(row.motionReview.previousMotionGap, 2.213);
    assert.equal(row.motionReview.comparedFrames, 82);
    assert.equal(row.motionReview.loopFrames, 0);
    assert.equal(row.motionReview.deliveryFrames, 82);
    assert.equal(row.motionReview.revisedMotionGap, 2.449);
    assert.equal(row.note, "Assigned coordinate-free colors to distinct cells, derived the arcs from the palette and increased code contrast.");
  }
  {
    const row = reviews['sFP0JFVk6vs'].segments.find(r => 'motionReview' in r && 'preview' in r && r.preview === '/components/brief-to-branded-slide-rail/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 60);
    assert.equal(row.motionReview.referencePeakFrame, 60);
    assert.equal(media['/component-previews/brief-to-branded-slide-rail.mp4'].sha256, 'd39795f68e2d69efae6c4c177fc3a53e8891bc47a208edf6ba28651c59e05bc6');
    assert.equal(media['/component-previews/brief-to-branded-slide-rail.png'].sha256, 'cc2eabe3c5fbfbf0f69ea55b162fa4edca8cc8751b32c8d83becafd0b303853a');
    assert.equal(row.motionReview.previousMotionGap, 2.222);
    assert.equal(row.motionReview.comparedFrames, 213);
    assert.equal(row.motionReview.loopFrames, 0);
    assert.equal(row.motionReview.deliveryFrames, 213);
    assert.equal(row.motionReview.revisedMotionGap, 2.488);
    assert.equal(row.note, "Changed the opening from a prompt to an expanding mark and centered the pullback on the slide rail.");
  }
  {
    const row = reviews['sFP0JFVk6vs'].segments.find(r => 'motionReview' in r && 'preview' in r && r.preview === '/components/account-brief-to-personalized-deck/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 177);
    assert.equal(row.motionReview.referencePeakFrame, 163);
    assert.equal(media['/component-previews/account-brief-to-personalized-deck.mp4'].sha256, 'edafcc56b9a658161c49a2748b8d67773f5c05984648cd2c15dfa5cab9160617');
    assert.equal(media['/component-previews/account-brief-to-personalized-deck.png'].sha256, '0c30101905477d1bff91c8ee2cfacca10387d4431d4ded1b9ffbf71a1eda3936');
    assert.equal(row.motionReview.previousMotionGap, 2.293);
    assert.equal(row.motionReview.comparedFrames, 216);
    assert.equal(row.motionReview.loopFrames, 0);
    assert.equal(row.motionReview.deliveryFrames, 216);
    assert.equal(row.motionReview.revisedMotionGap, 3.247);
    assert.equal(row.note, "Moved the file icons with the pointer and built the presentation as a growing stack of eight slides.");
  }
  {
    const row = reviews['sFP0JFVk6vs'].segments.find(r => 'motionReview' in r && 'preview' in r && r.preview === '/components/feature-chapter-tile-boards/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 159);
    assert.equal(row.motionReview.referencePeakFrame, 159);
    assert.equal(media['/component-previews/feature-chapter-tile-boards.mp4'].sha256, 'a2be675940579102687fa0f8bb0978e4921ee4bc3562e32864481087a390399d');
    assert.equal(media['/component-previews/feature-chapter-tile-boards.png'].sha256, '1d9b6f42e5efec6dec9f44d5f2ec9d89d1f6e7df156e013c2504ea71f6bdd8fb');
    assert.equal(row.motionReview.previousMotionGap, 7.351);
    assert.equal(row.motionReview.comparedFrames, 237);
    assert.equal(row.motionReview.loopFrames, 0);
    assert.equal(row.motionReview.deliveryFrames, 237);
    assert.equal(row.motionReview.revisedMotionGap, 8.375);
    assert.equal(row.note, "Moved solid groups of panels into place, added slight camera drift and exposed the panel labels.");
  }
  {
    const row = reviews['sFP0JFVk6vs'].segments.find(r => 'motionReview' in r && 'preview' in r && r.preview === '/components/one-message-across-deck-themes/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 132);
    assert.equal(row.motionReview.referencePeakFrame, 132);
    assert.equal(media['/component-previews/one-message-across-deck-themes.mp4'].sha256, 'ae723a8030820999886f3a0ef576a4bb9053d32297e55525406c5dc8c4b72d51');
    assert.equal(media['/component-previews/one-message-across-deck-themes.png'].sha256, '950ed75b42168bc7b427c5fd221870b9a7a68a1e354efb407e877bbcd038b692');
    assert.equal(row.motionReview.previousMotionGap, 2.361);
    assert.equal(row.motionReview.comparedFrames, 161);
    assert.equal(row.motionReview.loopFrames, 0);
    assert.equal(row.motionReview.deliveryFrames, 161);
    assert.equal(row.motionReview.revisedMotionGap, 1.764);
    assert.equal(row.note, "Delayed typing until the composer opens, spread the grid move out and restored the four theme cuts and final push.");
  }
});
