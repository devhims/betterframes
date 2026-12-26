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
    assert.equal(media['/component-previews/single-pointer-to-tiled-canvas.mp4'].sha256, '8575b44319f26cbec761898788f77fcfb90cece6c31fcc9dd8aa28cb567675e3');
    assert.equal(media['/component-previews/single-pointer-to-tiled-canvas.png'].sha256, '2edb957d02157d32f4a184ead7cdfad821deeede940e3b46a82aa12ad24e918a');
    assert.equal(row.motionReview.previousMotionGap, 0.679);
    assert.equal(row.motionReview.comparedFrames, 297);
    assert.equal(row.motionReview.loopFrames, 0);
    assert.equal(row.motionReview.deliveryFrames, 297);
    assert.equal(row.motionReview.revisedMotionGap, 0.598);
    assert.equal(row.note, "The pointer holds its size against tiles with varied illumination.");
  }
  {
    const row = reviews['TSWIZnsTTUw'].segments.find(r => 'preview' in r && r.preview === '/components/drag-marquee-across-objects/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 103);
    assert.equal(row.motionReview.referencePeakFrame, 103);
    assert.equal(media['/component-previews/drag-marquee-across-objects.mp4'].sha256, '320dd30ed993fcecb7de7dad6c715a16cb337bbbfea404e8960587afeb89048e');
    assert.equal(media['/component-previews/drag-marquee-across-objects.png'].sha256, '36e636b9ddfbbcca31641ec66391bc08ba9c27fdbc5433044a659ce5a1302efc');
    assert.equal(row.motionReview.previousMotionGap, 0.303);
    assert.equal(row.motionReview.comparedFrames, 106);
    assert.equal(row.motionReview.loopFrames, 0);
    assert.equal(row.motionReview.deliveryFrames, 106);
    assert.equal(row.motionReview.revisedMotionGap, 0.329);
    assert.equal(row.note, "Selection closes around the objects as the marquee lands at frame 31.");
  }
  {
    const row = reviews['TSWIZnsTTUw'].segments.find(r => 'preview' in r && r.preview === '/components/hue-wheel-to-linked-swatches/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 119);
    assert.equal(row.motionReview.referencePeakFrame, 119);
    assert.equal(media['/component-previews/hue-wheel-to-linked-swatches.mp4'].sha256, 'a93aa89f2ed10973bc227438d85019910a2366011aba0c74e6eca0010c249d66');
    assert.equal(media['/component-previews/hue-wheel-to-linked-swatches.png'].sha256, '9d6e3a2dd415d290afea5908f7f83264d744e4d217975e65195c8ce7a1da6954');
    assert.equal(row.motionReview.previousMotionGap, 0.129);
    assert.equal(row.motionReview.comparedFrames, 145);
    assert.equal(row.motionReview.loopFrames, 0);
    assert.equal(row.motionReview.deliveryFrames, 145);
    assert.equal(row.motionReview.revisedMotionGap, 0.114);
    assert.equal(row.note, "The wheel uses unequal colour sectors to keep the editable markers, hex codes and swatches consistent. This differs from the film’s cyan marker.");
  }
  {
    const row = reviews['TSWIZnsTTUw'].segments.find(r => 'preview' in r && r.preview === '/components/four-cursors-split-a-glass-membrane/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 695);
    assert.equal(row.motionReview.referencePeakFrame, 695);
    assert.equal(media['/component-previews/four-cursors-split-a-glass-membrane.mp4'].sha256, '50af07b86b9e4befb570c5b1884ae85a04bc32da743bb51ead526a4023535dc1');
    assert.equal(media['/component-previews/four-cursors-split-a-glass-membrane.png'].sha256, 'a12f00da7ae23ee70b213f17fabe5babba1164ce3277d43f091d1c331eca92a2');
    assert.equal(row.motionReview.previousMotionGap, 0.401);
    assert.equal(row.motionReview.comparedFrames, 743);
    assert.equal(row.motionReview.loopFrames, 0);
    assert.equal(row.motionReview.deliveryFrames, 743);
    assert.equal(row.motionReview.revisedMotionGap, 0.455);
    assert.equal(row.note, "Watch the rounded stretch at frame 472 and the translucent cursor across the softened rim.");
  }
  {
    const row = reviews['TSWIZnsTTUw'].segments.find(r => 'preview' in r && r.preview === '/components/two-collaborators-form-a-symbol/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 213);
    assert.equal(row.motionReview.referencePeakFrame, 213);
    assert.equal(media['/component-previews/two-collaborators-form-a-symbol.mp4'].sha256, '5cdf07ba7d4997b34ededeabe24018ba697fe8f24ad058c5f0724fdd99c2e22c');
    assert.equal(media['/component-previews/two-collaborators-form-a-symbol.png'].sha256, 'accae0df8f06961221bfe74544e2a4c9e37404b66b6f3c97506bf34c1fdec163');
    assert.equal(row.motionReview.previousMotionGap, 0.749);
    assert.equal(row.motionReview.comparedFrames, 236);
    assert.equal(row.motionReview.loopFrames, 0);
    assert.equal(row.motionReview.deliveryFrames, 236);
    assert.equal(row.motionReview.revisedMotionGap, 0.85);
    assert.equal(row.note, "A tighter opening crop pulls back to the two selections. A flash joins the collaborators at the centre.");
  }
  {
    const row = reviews['TSWIZnsTTUw'].segments.find(r => 'preview' in r && r.preview === '/components/wireframe-to-styled-form-and-css/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 182);
    assert.equal(row.motionReview.referencePeakFrame, 182);
    assert.equal(media['/component-previews/wireframe-to-styled-form-and-css.mp4'].sha256, '98d0a78a81ae44e8bf03bb5e7652e20998799e7f2d00e4d7fcaef687e1bd9738');
    assert.equal(media['/component-previews/wireframe-to-styled-form-and-css.png'].sha256, 'fd1cb6fee139aa75d5710a891af95779b226bd08efb64eef3ea737783f809195');
    assert.equal(row.motionReview.previousMotionGap, 2.201);
    assert.equal(row.motionReview.comparedFrames, 431);
    assert.equal(row.motionReview.loopFrames, 0);
    assert.equal(row.motionReview.deliveryFrames, 431);
    assert.equal(row.motionReview.revisedMotionGap, 1.861);
    assert.equal(row.note, "The expanding frame reveals the wire layout. The glass surface blurs the spheres, then the light wipe reveals the code.");
  }
  {
    const row = reviews['TSWIZnsTTUw'].segments.find(r => 'preview' in r && r.preview === '/components/scale-and-duplicate-a-vector-mark/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 372);
    assert.equal(row.motionReview.referencePeakFrame, 372);
    assert.equal(media['/component-previews/scale-and-duplicate-a-vector-mark.mp4'].sha256, '90f70acd38c94478c09eda35ac41ae3ce7c65b835c7c4dfb948a77f0271bdb8a');
    assert.equal(media['/component-previews/scale-and-duplicate-a-vector-mark.png'].sha256, 'ce26165e6cbbe01d33403ada6d6b84bdec26cb00372eed1ae183778eae15e50c');
    assert.equal(row.motionReview.previousMotionGap, 0.334);
    assert.equal(row.motionReview.comparedFrames, 515);
    assert.equal(row.motionReview.loopFrames, 0);
    assert.equal(row.motionReview.deliveryFrames, 515);
    assert.equal(row.motionReview.revisedMotionGap, 0.35);
    assert.equal(row.note, "The outlined mark changes scale before the duplicate moves out.");
  }
});
