import assert from 'node:assert/strict';
import test from 'node:test';
import reviews from '../data/film-segments.json' with { type: 'json' };
import media from '../data/preview-media.json' with { type: 'json' };
import entries from '../data/pro-previews.json' with { type: 'json' };

test('TSWIZnsTTUw keeps standalone clips aligned with their original film ranges', () => {
  const review = reviews['TSWIZnsTTUw'];
  const candidates = review.segments.filter((row) => 'decision' in row && (row.decision === 'Needs refinement' || row.decision === 'Built'));
  const picked = candidates.filter((row) => 'pick' in row && row.pick);
  assert.ok(review.objective && review.editorialPattern);
  assert.ok(picked.length && picked.length < candidates.length);
  const catalog = entries.filter((item) => item.source?.id === 'TSWIZnsTTUw');
  assert.equal(candidates.length, 7);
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
    const row = reviews['TSWIZnsTTUw'].segments.find(r => 'preview' in r && r.preview === '/components/single-pointer-to-tiled-canvas/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 289);
    assert.equal(row.motionReview.referencePeakFrame, 290);
    assert.equal(media['/component-previews/single-pointer-to-tiled-canvas.mp4'].sha256, 'e32023f4ba8324c0c8878f31ffeec5e716816b8e65e03880d089429072a88ea8');
    assert.equal(media['/component-previews/single-pointer-to-tiled-canvas.png'].sha256, '40d3acab5e66fae35860d180d98bff041fb479698b118d17171e80f488068726');
  }
  {
    const row = reviews['TSWIZnsTTUw'].segments.find(r => 'preview' in r && r.preview === '/components/drag-marquee-across-objects/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 103);
    assert.equal(row.motionReview.referencePeakFrame, 103);
    assert.equal(media['/component-previews/drag-marquee-across-objects.mp4'].sha256, '4d222628521d6493227c2dfadd771164785b0453ad38bbbfb02e3030a2f6ee0e');
    assert.equal(media['/component-previews/drag-marquee-across-objects.png'].sha256, '5d7f430951b5eec1bf7b42031b0c3b9a9abb9c10ec82e586e8dc55ba5183ce57');
  }
  {
    const row = reviews['TSWIZnsTTUw'].segments.find(r => 'preview' in r && r.preview === '/components/hue-wheel-to-linked-swatches/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 119);
    assert.equal(row.motionReview.referencePeakFrame, 119);
    assert.equal(media['/component-previews/hue-wheel-to-linked-swatches.mp4'].sha256, 'c62fc8a03bb27e0666e62d394bc3b2da4560a080e59d998dde8e0baf989d7275');
    assert.equal(media['/component-previews/hue-wheel-to-linked-swatches.png'].sha256, '6a2f1e37c3d1b1535beb09b18a23c2410d76a07299e5b4b8f73f949a223a0f97');
  }
  {
    const row = reviews['TSWIZnsTTUw'].segments.find(r => 'preview' in r && r.preview === '/components/four-cursors-split-a-glass-membrane/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 695);
    assert.equal(row.motionReview.referencePeakFrame, 695);
    assert.equal(media['/component-previews/four-cursors-split-a-glass-membrane.mp4'].sha256, '5c412e78b511eb3d3b082b416ec446f8acaa77377651f03cc27bc83d3c779b87');
    assert.equal(media['/component-previews/four-cursors-split-a-glass-membrane.png'].sha256, '7b5a727579c23247823c5379de6840fcd92f0fafb2a6012ab0f80b3766c062cc');
  }
  {
    const row = reviews['TSWIZnsTTUw'].segments.find(r => 'preview' in r && r.preview === '/components/two-collaborators-form-a-symbol/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 213);
    assert.equal(row.motionReview.referencePeakFrame, 213);
    assert.equal(media['/component-previews/two-collaborators-form-a-symbol.mp4'].sha256, '2059250ac9b7d39c394b3cac30022fd83439eed2e1ec931f1de32b555672f8fb');
    assert.equal(media['/component-previews/two-collaborators-form-a-symbol.png'].sha256, '78644be36d2d9818dc574f9d0cf43c309f0cc2d92e8e5fa919ffdb3fcb487ba4');
  }
  {
    const row = reviews['TSWIZnsTTUw'].segments.find(r => 'preview' in r && r.preview === '/components/wireframe-to-styled-form-and-css/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 182);
    assert.equal(row.motionReview.referencePeakFrame, 182);
    assert.equal(media['/component-previews/wireframe-to-styled-form-and-css.mp4'].sha256, 'bf2c68b6459cca7fb41e0af96f22977c04f48f2e8aca18717e1f1b9583459a58');
    assert.equal(media['/component-previews/wireframe-to-styled-form-and-css.png'].sha256, 'fd1cb6fee139aa75d5710a891af95779b226bd08efb64eef3ea737783f809195');
  }
  {
    const row = reviews['TSWIZnsTTUw'].segments.find(r => 'preview' in r && r.preview === '/components/scale-and-duplicate-a-vector-mark/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 372);
    assert.equal(row.motionReview.referencePeakFrame, 372);
    assert.equal(media['/component-previews/scale-and-duplicate-a-vector-mark.mp4'].sha256, '65940887bc20ee816fefa0fd48c993f4da217696b7483454c71b187776c04d3e');
    assert.equal(media['/component-previews/scale-and-duplicate-a-vector-mark.png'].sha256, '93f98a640730eb29ddb9f9015ba68b6da544fabafee057144985329fbb1aa1dc');
  }
});
