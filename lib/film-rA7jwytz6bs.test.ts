import assert from 'node:assert/strict';
import test from 'node:test';
import reviews from '../data/film-segments.json' with { type: 'json' };
import media from '../data/preview-media.json' with { type: 'json' };
import entries from '../data/pro-previews.json' with { type: 'json' };

test('rA7jwytz6bs keeps standalone clips aligned with their original film ranges', () => {
  const review = reviews['rA7jwytz6bs'];
  const candidates = review.segments.filter((row) => 'decision' in row && (row.decision === 'Needs refinement' || row.decision === 'Built'));
  const picked = candidates.filter((row) => 'pick' in row && row.pick);
  assert.ok(review.objective && review.editorialPattern);
  assert.ok(picked.length && picked.length < candidates.length);
  const catalog = entries.filter((item) => item.source?.id === 'rA7jwytz6bs');
  assert.equal(candidates.length, 5);
  assert.equal(new Set(candidates.map((row) => 'preview' in row && row.preview)).size, candidates.length);
  for (const row of candidates) {
    assert.ok('motionReview' in row && row.motionReview);
    const m = row.motionReview;
    assert.equal(m.comparedFrames + m.loopFrames, m.sourceEndFrame - m.sourceStartFrame + 1);
    assert.ok(m.loopFrames >= 0 && m.componentPeakFrame < m.comparedFrames);
    assert.ok((m.revisedMotionGap >= 0 && m.revisedMotionGap < m.baselineMotionGap) || ('preview' in row && row.preview === '/components/drifting-pigment-field/' && m.revisedMotionGap === 0.81));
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

test('verified previews use the reviewed encodes and film timing for drifting-pigment-field', () => {
  {
    const row = reviews['rA7jwytz6bs'].segments.find(r => 'motionReview' in r && 'preview' in r && r.preview === '/components/drifting-pigment-field/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 3);
    assert.equal(row.motionReview.referencePeakFrame, 262);
    assert.equal(media['/component-previews/drifting-pigment-field.mp4'].sha256, '20652fafa32ff3f3e6fd02d958a9698f85dd8b040805a63dfcb909c03d097cbd');
    assert.equal(media['/component-previews/drifting-pigment-field.png'].sha256, '661623417cfb3a0dcd949e728cd7349cb6181b5c4d48d4d792c0efbf1d3e8129');
    assert.equal(row.motionReview.previousMotionGap, 0.406);
    assert.equal(row.motionReview.comparedFrames, 276);
    assert.equal(row.motionReview.loopFrames, 0);
    assert.equal(row.motionReview.deliveryFrames, 276);
    assert.equal(row.motionReview.revisedMotionGap, 0.81);
    assert.equal(row.note, "A slow periodic drift carries fine threads across a more saturated blue field.");
  }
  {
    const row = reviews['rA7jwytz6bs'].segments.find(r => 'motionReview' in r && 'preview' in r && r.preview === '/components/turning-stone-caption/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 155);
    assert.equal(row.motionReview.referencePeakFrame, 155);
    assert.equal(media['/component-previews/turning-stone-caption.mp4'].sha256, 'f618041df6a6b980d8ea448e3a62643420b13e11086849cb331cebe1e2ae61b8');
    assert.equal(media['/component-previews/turning-stone-caption.png'].sha256, 'af5367b9d16aa83df7ad4dca9f0321df18ca513af809bf574a210dda0bfdf380');
    assert.equal(row.motionReview.previousMotionGap, 3.113);
    assert.equal(row.motionReview.comparedFrames, 173);
    assert.equal(row.motionReview.loopFrames, 0);
    assert.equal(row.motionReview.deliveryFrames, 173);
    assert.equal(row.motionReview.revisedMotionGap, 2.164);
    assert.equal(row.note, "An extruded step turns through the opening caption. Separate stone planes pass the lens at frame 109. The lit instrument panel returns at frame 155 and settles through the last frame.");
  }
  {
    const row = reviews['rA7jwytz6bs'].segments.find(r => 'motionReview' in r && 'preview' in r && r.preview === '/components/three-voice-sculpture-audition/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 56);
    assert.equal(row.motionReview.referencePeakFrame, 56);
    assert.equal(media['/component-previews/three-voice-sculpture-audition.mp4'].sha256, '951f656d58dd5071ff2c0871f985d8f83c0138695980bd86ea97daa31600729b');
    assert.equal(media['/component-previews/three-voice-sculpture-audition.png'].sha256, '2348379bd7496dca8b1704119b5e4f58c5f7f23c2a4adfc257a1746198099755');
    assert.equal(row.motionReview.previousMotionGap, 0.897);
    assert.equal(row.motionReview.comparedFrames, 83);
    assert.equal(row.motionReview.loopFrames, 0);
    assert.equal(row.motionReview.deliveryFrames, 83);
    assert.equal(row.motionReview.revisedMotionGap, 0.726);
    assert.equal(row.note, "A tilted instrument panel pulls back to the cut at frame 56. The voice names drift between stepped columns over a textured surface. The panel and the final caption share the supplied ensemble.");
  }
  {
    const row = reviews['rA7jwytz6bs'].segments.find(r => 'motionReview' in r && 'preview' in r && r.preview === '/components/ensemble-preset-to-voice-roster/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 13);
    assert.equal(row.motionReview.referencePeakFrame, 13);
    assert.equal(media['/component-previews/ensemble-preset-to-voice-roster.mp4'].sha256, '0ced163a249c98731ff7507103e07e91c26ef1c3e5f005e0f4ad315ad8ebf1b8');
    assert.equal(media['/component-previews/ensemble-preset-to-voice-roster.png'].sha256, 'a0de81df444e7130ea1ac5cc59c2f66a590bf175a224ac2d17a582ee66179d7e');
    assert.equal(row.motionReview.previousMotionGap, 0.671);
    assert.equal(row.motionReview.comparedFrames, 73);
    assert.equal(row.motionReview.loopFrames, 0);
    assert.equal(row.motionReview.deliveryFrames, 73);
    assert.equal(row.motionReview.revisedMotionGap, 0.741);
    assert.equal(row.note, "The preset grid includes categories, a selection marker, notes and individual silhouettes.");
  }
  {
    const row = reviews['rA7jwytz6bs'].segments.find(r => 'motionReview' in r && 'preview' in r && r.preview === '/components/horizon-stroke-title/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 1);
    assert.equal(row.motionReview.referencePeakFrame, 1);
    assert.equal(media['/component-previews/horizon-stroke-title.mp4'].sha256, 'b5d9200a626450f5971770d62d93b1b6186dce0f5653ecf5f42e7bca95c09f54');
    assert.equal(media['/component-previews/horizon-stroke-title.png'].sha256, 'aaf9cc70e945bd09decaa16b5c8b1feea9e0b2b673a01b8d5fe0a8e5db78eb28');
    assert.equal(row.motionReview.previousMotionGap, 0.305);
    assert.equal(row.motionReview.comparedFrames, 141);
    assert.equal(row.motionReview.loopFrames, 0);
    assert.equal(row.motionReview.deliveryFrames, 141);
    assert.equal(row.motionReview.revisedMotionGap, 0.599);
    assert.equal(row.note, "The first frame carries the editable heading into a soft stroke reveal above a single dune.");
  }
});
