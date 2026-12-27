import assert from 'node:assert/strict';
import test from 'node:test';
import reviews from '../data/film-segments.json' with { type: 'json' };
import media from '../data/preview-media.json' with { type: 'json' };
import entries from '../data/pro-previews.json' with { type: 'json' };

test('bmGrygTAjH0 keeps standalone clips aligned with their original film ranges', () => {
  const review = reviews['bmGrygTAjH0'];
  const candidates = review.segments.filter((row) => 'decision' in row && (row.decision === 'Needs refinement' || row.decision === 'Built'));
  const picked = candidates.filter((row) => 'pick' in row && row.pick);
  assert.ok(review.objective && review.editorialPattern);
  assert.ok(picked.length && picked.length < candidates.length);
  const catalog = entries.filter((item) => item.source?.id === 'bmGrygTAjH0');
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

test('verified previews use the reviewed encodes and film timing for lifted-glass-toolbar', () => {
  {
    const row = reviews['bmGrygTAjH0'].segments.find(r => 'preview' in r && r.preview === '/components/lifted-glass-toolbar/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 3);
    assert.equal(row.motionReview.referencePeakFrame, 3);
    assert.equal(media['/component-previews/lifted-glass-toolbar.mp4'].sha256, 'ce5a29ae0e727f25c074804c78405fb7907f57867e18ed39c3028892b610c88a');
    assert.equal(media['/component-previews/lifted-glass-toolbar.png'].sha256, 'cf7b37817c9fd501a59ab60ab6c9af74ebb92cf942dcef3632c018ca334cee67');
    assert.ok(row.motionReview.revisedMotionGap < 0.724);
    assert.equal(row.motionReview.previousMotionGap, 0.58);
    assert.equal(row.motionReview.comparedFrames, 116);
    assert.equal(row.motionReview.loopFrames, 0);
    assert.equal(row.motionReview.deliveryFrames, 116);
    assert.equal(row.motionReview.revisedMotionGap, 0.571);
    assert.equal(row.note, "Used blue light during the opening and staggered the icons from bottom to top through frame 110.");
  }
  {
    const row = reviews['bmGrygTAjH0'].segments.find(r => 'preview' in r && r.preview === '/components/pearlescent-focus-field/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 16);
    assert.equal(row.motionReview.referencePeakFrame, 16);
    assert.equal(media['/component-previews/pearlescent-focus-field.mp4'].sha256, 'b5ae6a5ab54bbc5609e28b3cce8a34f52543ae6085944ce32f7fc191fe4742c7');
    assert.equal(media['/component-previews/pearlescent-focus-field.png'].sha256, 'eb45eb5c862e1afa0b444b7377cba9b4f569d2d83b20a8f6c279ce8381b58945');
    assert.ok(row.motionReview.revisedMotionGap < 0.416);
    assert.ok(row.motionReview.revisedMotionGap < 0.141);
    assert.equal(row.motionReview.previousMotionGap, 0.112);
    assert.equal(row.motionReview.comparedFrames, 231);
    assert.equal(row.motionReview.loopFrames, 0);
    assert.equal(row.motionReview.deliveryFrames, 304);
    assert.equal(row.motionReview.revisedMotionGap, 0.112);
    assert.equal(row.note, "Linked the corner lights to the replacement palette.");
  }
  {
    const row = reviews['bmGrygTAjH0'].segments.find(r => 'preview' in r && r.preview === '/components/focus-deck-to-mini-player/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 68);
    assert.equal(row.motionReview.referencePeakFrame, 68);
    assert.equal(media['/component-previews/focus-deck-to-mini-player.mp4'].sha256, '754c1321acc9a20f34eac3036c6b776a98fc6d8fd73067de7e428bdcb813d297');
    assert.equal(media['/component-previews/focus-deck-to-mini-player.png'].sha256, '7314406d8072738f92b14f090b5f801e40ef1a9db5a88bc737e8518cde3c2dd1');
    assert.equal(row.motionReview.previousMotionGap, 0.327);
    assert.equal(row.motionReview.comparedFrames, 118);
    assert.equal(row.motionReview.loopFrames, 0);
    assert.equal(row.motionReview.deliveryFrames, 118);
    assert.equal(row.motionReview.revisedMotionGap, 0.327);
    assert.equal(row.note, "Reduced the opening orb, strengthened the ripples and added browser controls.");
  }
  {
    const row = reviews['bmGrygTAjH0'].segments.find(r => 'preview' in r && r.preview === '/components/distributed-ripple-backdrop/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 14);
    assert.equal(row.motionReview.referencePeakFrame, 13);
    assert.equal(media['/component-previews/distributed-ripple-backdrop.mp4'].sha256, 'b3b9d28a05ca6a3a8e9a4b83cc642e04b8a8aef1e31ea6df1364e379f58f1d2f');
    assert.equal(media['/component-previews/distributed-ripple-backdrop.png'].sha256, 'f327c6af0f2e2b15a8fb5e2bf45c6e5fb28b7bb1f4cf712c01fe4229f67cb0ea');
    assert.ok(row.motionReview.revisedMotionGap < 0.285);
    assert.ok(row.motionReview.revisedMotionGap < 0.157);
    assert.equal(row.motionReview.previousMotionGap, 0.094);
    assert.equal(row.motionReview.comparedFrames, 96);
    assert.equal(row.motionReview.loopFrames, 0);
    assert.equal(row.motionReview.deliveryFrames, 120);
    assert.equal(row.motionReview.revisedMotionGap, 0.082);
    assert.equal(row.note, "Added a second soft rim layer and adjusted the spacing and fade of the inner rings.");
  }
  {
    const row = reviews['bmGrygTAjH0'].segments.find(r => 'preview' in r && r.preview === '/components/exercise-picker-to-paced-arcs/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 41);
    assert.equal(row.motionReview.referencePeakFrame, 41);
    assert.equal(media['/component-previews/exercise-picker-to-paced-arcs.mp4'].sha256, 'a3a0741ab31befd838fb035a8a1087bfe827392dba0bd659b3eeb7fe0095e143');
    assert.equal(media['/component-previews/exercise-picker-to-paced-arcs.png'].sha256, 'debf2b66ca639dca5add74601c18608f8e1e5d92199f628ef26e772117276baa');
    assert.ok(row.motionReview.revisedMotionGap < 0.522);
    assert.equal(row.motionReview.previousMotionGap, 0.459);
    assert.equal(row.motionReview.comparedFrames, 251);
    assert.equal(row.motionReview.loopFrames, 0);
    assert.equal(row.motionReview.deliveryFrames, 251);
    assert.equal(row.motionReview.revisedMotionGap, 0.408);
    assert.equal(row.note, "Added color to the orb rim, enlarged the first ring and eased the orb back during exhalation.");
  }
});
