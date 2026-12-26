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

test('verified previews use the reviewed encodes and film timing for drifting-pigment-field', () => {
  {
    const row = reviews['rA7jwytz6bs'].segments.find(r => 'motionReview' in r && 'preview' in r && r.preview === '/components/drifting-pigment-field/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 252);
    assert.equal(row.motionReview.referencePeakFrame, 262);
    assert.equal(media['/component-previews/drifting-pigment-field.mp4'].sha256, '788fca7cfd07104064a390d358bddbbffa10f371b5586253069964acddcb55f8');
    assert.equal(media['/component-previews/drifting-pigment-field.png'].sha256, 'a402cb490e42eadeca2eb5b6e9c18cf21a78fea678d948cb01aba1708a4fedcc');
  }
  {
    const row = reviews['rA7jwytz6bs'].segments.find(r => 'motionReview' in r && 'preview' in r && r.preview === '/components/turning-stone-caption/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 155);
    assert.equal(row.motionReview.referencePeakFrame, 155);
    assert.equal(media['/component-previews/turning-stone-caption.mp4'].sha256, '33e7056fd2eddfdaddf086087e529890395fbf0b37a8431d718b1dbaf35d0bb4');
    assert.equal(media['/component-previews/turning-stone-caption.png'].sha256, 'db2df4fbc167a57fb652e5fc8432d76d4e480910e85ad7578a0a7384ad0a6d9b');
  }
  {
    const row = reviews['rA7jwytz6bs'].segments.find(r => 'motionReview' in r && 'preview' in r && r.preview === '/components/three-voice-sculpture-audition/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 56);
    assert.equal(row.motionReview.referencePeakFrame, 56);
    assert.equal(media['/component-previews/three-voice-sculpture-audition.mp4'].sha256, '35d151257121b42834051303ce2d8f069cd1ab910ed804fde1414c634ec19f7e');
    assert.equal(media['/component-previews/three-voice-sculpture-audition.png'].sha256, '246ab3162fd1cc84cd2084b1f971b6788b7ebe1e0e487985818e08b61cfa9a09');
  }
  {
    const row = reviews['rA7jwytz6bs'].segments.find(r => 'motionReview' in r && 'preview' in r && r.preview === '/components/ensemble-preset-to-voice-roster/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 13);
    assert.equal(row.motionReview.referencePeakFrame, 13);
    assert.equal(media['/component-previews/ensemble-preset-to-voice-roster.mp4'].sha256, '6fc9a4bd0ce4a41b79c2892f51a88fe38eb2ae62a08d306ed8f7cbe188c6d783');
    assert.equal(media['/component-previews/ensemble-preset-to-voice-roster.png'].sha256, '2c4f21192526d98d8e69c2d14aa7b4b35f09cc30b778eecd7a5d000557d419f9');
    assert.equal(row.note, "The pigment gives way to the preset roster. Text follows the brightness of each card and header.");
  }
  {
    const row = reviews['rA7jwytz6bs'].segments.find(r => 'motionReview' in r && 'preview' in r && r.preview === '/components/horizon-stroke-title/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 1);
    assert.equal(row.motionReview.referencePeakFrame, 1);
    assert.equal(media['/component-previews/horizon-stroke-title.mp4'].sha256, '044177d5a5fd85895c3280361857a108379677acf14138696377c09cb3ab62a3');
    assert.equal(media['/component-previews/horizon-stroke-title.png'].sha256, 'bec08f68a24226fbd642a6f8099afc62ce6842cee2b5fa79f0f235a323f07161');
    assert.equal(row.note, "The editable stroke title draws over a moving illustrated dune horizon after the roster cut.");
  }
});
