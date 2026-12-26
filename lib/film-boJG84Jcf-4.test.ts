import assert from 'node:assert/strict';
import test from 'node:test';
import reviews from '../data/film-segments.json' with { type: 'json' };
import media from '../data/preview-media.json' with { type: 'json' };
import entries from '../data/pro-previews.json' with { type: 'json' };

test('boJG84Jcf-4 keeps standalone clips aligned with their original film ranges', () => {
  const review = reviews['boJG84Jcf-4'];
  const candidates = review.segments.filter((row) => 'decision' in row && ((row.decision === 'Needs refinement' || row.decision === 'Built') || row.decision === 'Built'));
  const picked = candidates.filter((row) => 'pick' in row && row.pick);
  assert.ok(review.objective && review.editorialPattern);
  assert.ok(picked.length && picked.length < candidates.length);
  const catalog = entries.filter((item) => item.source?.id === 'boJG84Jcf-4');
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

test('verified previews use the reviewed encodes and film timing', () => {
  {
    const row = reviews['boJG84Jcf-4'].segments.find(r => 'preview' in r && r.preview === '/components/choice-list-to-unified-mode/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 110);
    assert.equal(row.motionReview.referencePeakFrame, 110);
    assert.equal(media['/component-previews/choice-list-to-unified-mode.mp4'].sha256, '0e8316e4f9e54e809ceece5bc432be4c4a23eec1b114508ce39fd2da1b8dacfa');
    assert.equal(media['/component-previews/choice-list-to-unified-mode.png'].sha256, '97bca1edfa15ed8433b3fc3f93a68ab4ff4698b1ab385606c397b9f1a23ff97e');
    assert.equal(row.motionReview.previousMotionGap, 0.036);
    assert.equal(row.motionReview.comparedFrames, 174);
    assert.equal(row.motionReview.loopFrames, 0);
    assert.equal(row.motionReview.deliveryFrames, 174);
    assert.equal(row.motionReview.revisedMotionGap, 0.036);
    assert.equal(row.note, "The opening holds the shorter six-row step. The closing check draws in two frames.");
  }
});

test('verified previews use the reviewed encodes and film timing for traveling-highlight-status-phrases', () => {
  {
    const row = reviews['boJG84Jcf-4'].segments.find(r => 'preview' in r && r.preview === '/components/traveling-highlight-status-phrases/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 87);
    assert.equal(row.motionReview.referencePeakFrame, 136);
    assert.equal(media['/component-previews/traveling-highlight-status-phrases.mp4'].sha256, '325be3b91346df7f39a708a487715f0b8477e0bb1ac555805b03dfe071b05778');
    assert.equal(media['/component-previews/traveling-highlight-status-phrases.png'].sha256, '3908b921fad94ee90e28a0b75f81a45de2c112670216b58cabe91a0bc63b8821');
    assert.equal(row.motionReview.previousMotionGap, 0.055);
    assert.equal(row.motionReview.comparedFrames, 137);
    assert.equal(row.motionReview.loopFrames, 0);
    assert.equal(row.motionReview.deliveryFrames, 137);
    assert.equal(row.motionReview.revisedMotionGap, 0.078);
    assert.equal(row.note, "The wider highlight follows each phrase through the two soft wipes.");
  }
  {
    const row = reviews['boJG84Jcf-4'].segments.find(r => 'preview' in r && r.preview === '/components/assumptions-to-scenario-lines/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 23);
    assert.equal(row.motionReview.referencePeakFrame, 30);
    assert.equal(media['/component-previews/assumptions-to-scenario-lines.mp4'].sha256, '12f0599fa1779e1fbf6667c0c63781c53b7b2b6746034a7a6ab5a062a27e9d37');
    assert.equal(media['/component-previews/assumptions-to-scenario-lines.png'].sha256, 'eec2ec080fc4488b4f670e7d3099f938e94588a666a8860a3b2b96abb3c2f3fa');
    assert.equal(row.motionReview.previousMotionGap, 1.804);
    assert.equal(row.motionReview.comparedFrames, 130);
    assert.equal(row.motionReview.loopFrames, 0);
    assert.equal(row.motionReview.deliveryFrames, 130);
    assert.equal(row.motionReview.revisedMotionGap, 1.88);
    assert.equal(row.note, "The document scrolls earlier and the second chart line waits for the first. Each label appears with its series.");
  }
  {
    const row = reviews['boJG84Jcf-4'].segments.find(r => 'preview' in r && r.preview === '/components/selected-sentence-to-follow-up/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 5);
    assert.equal(row.motionReview.referencePeakFrame, 32);
    assert.equal(media['/component-previews/selected-sentence-to-follow-up.mp4'].sha256, 'd1dbdbb0f85c8d8a9005224fd5eee434650d28a3ac6d0d55f579405f2882eafa');
    assert.equal(media['/component-previews/selected-sentence-to-follow-up.png'].sha256, '8d62b3b6eb3505456408da31631e0c2beffc65f6c99dd8ff955f2a23bc6ddaa1');
    assert.equal(row.motionReview.previousMotionGap, 2.419);
    assert.equal(row.motionReview.comparedFrames, 144);
    assert.equal(row.motionReview.loopFrames, 0);
    assert.equal(row.motionReview.deliveryFrames, 144);
    assert.equal(row.motionReview.revisedMotionGap, 1.542);
    assert.equal(row.note, "The paragraph scrolls before the camera moves in. The attached quotation stays with the follow-up.");
  }
  {
    const row = reviews['boJG84Jcf-4'].segments.find(r => 'preview' in r && r.preview === '/components/message-color-cycle-and-reply/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 59);
    assert.equal(row.motionReview.referencePeakFrame, 59);
    assert.equal(media['/component-previews/message-color-cycle-and-reply.mp4'].sha256, '6c52cd4015c4ffa976212340131a505c297005f34b2291c020045cc0a1d45d84');
    assert.equal(media['/component-previews/message-color-cycle-and-reply.png'].sha256, '732cfb3ef602e66957c8b0ff41c2c55da3ceece5deaff0bed21930caebf51a52');
    assert.ok(row.motionReview.revisedMotionGap < 0.239);
    assert.equal(row.motionReview.previousMotionGap, 0.054);
    assert.equal(row.motionReview.comparedFrames, 115);
    assert.equal(row.motionReview.loopFrames, 0);
    assert.equal(row.motionReview.deliveryFrames, 115);
    assert.equal(row.motionReview.revisedMotionGap, 0.056);
    assert.equal(row.note, "The final sentence streams in after the bubble settles. The actions clear its last line.");
  }
});
