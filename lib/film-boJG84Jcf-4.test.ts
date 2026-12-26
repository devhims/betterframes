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
    assert.equal(media['/component-previews/choice-list-to-unified-mode.mp4'].sha256, '58fb8e246e846bc07322fb5f031cca560968518591c5a35dcbb36e649ac16b10');
    assert.equal(media['/component-previews/choice-list-to-unified-mode.png'].sha256, '97bca1edfa15ed8433b3fc3f93a68ab4ff4698b1ab385606c397b9f1a23ff97e');
  }
});

test('verified previews use the reviewed encodes and film timing for traveling-highlight-status-phrases', () => {
  {
    const row = reviews['boJG84Jcf-4'].segments.find(r => 'preview' in r && r.preview === '/components/traveling-highlight-status-phrases/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 72);
    assert.equal(row.motionReview.referencePeakFrame, 136);
    assert.equal(media['/component-previews/traveling-highlight-status-phrases.mp4'].sha256, '63d8fb5ca7b7d6dd77d7546dd18c4c5c1830e20e9d82c89dfa8aa81eb876776e');
    assert.equal(media['/component-previews/traveling-highlight-status-phrases.png'].sha256, 'b908e99014356ae1bd05d66aba309103b4b82734803288af56be94072c4ceca4');
  }
  {
    const row = reviews['boJG84Jcf-4'].segments.find(r => 'preview' in r && r.preview === '/components/assumptions-to-scenario-lines/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 32);
    assert.equal(row.motionReview.referencePeakFrame, 30);
    assert.equal(media['/component-previews/assumptions-to-scenario-lines.mp4'].sha256, 'b04ed3d1105aa3625c08a4231cdef160fcf1088e2a07c6d1b9bda67e1ab16f49');
    assert.equal(media['/component-previews/assumptions-to-scenario-lines.png'].sha256, 'd08d5e85a32838452a2141df8fae6d98c29b681566250ab8e2702c472be5bcd4');
  }
  {
    const row = reviews['boJG84Jcf-4'].segments.find(r => 'preview' in r && r.preview === '/components/selected-sentence-to-follow-up/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 26);
    assert.equal(row.motionReview.referencePeakFrame, 32);
    assert.equal(media['/component-previews/selected-sentence-to-follow-up.mp4'].sha256, '05047ff8435b08ecfbd15ab590ac80bbe9e8827dd355fe92a05d7584e5b59b86');
    assert.equal(media['/component-previews/selected-sentence-to-follow-up.png'].sha256, '9724872b41f9cabf2e92990319a17c26488642f78731a646f85c2de477f6de36');
  }
  {
    const row = reviews['boJG84Jcf-4'].segments.find(r => 'preview' in r && r.preview === '/components/message-color-cycle-and-reply/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 59);
    assert.equal(row.motionReview.referencePeakFrame, 59);
    assert.equal(media['/component-previews/message-color-cycle-and-reply.mp4'].sha256, '77b4362cba21cee7ff6e9ea4e86a74d7bc5036cecd0381301c5367c32a858f86');
    assert.equal(media['/component-previews/message-color-cycle-and-reply.png'].sha256, 'a54ca5556951b3425b40ce6268c7aa66d054abd700ce54c785d6bb6d53d83271');
    assert.ok(row.motionReview.revisedMotionGap < 0.239);
    assert.equal(row.note, "The question changes color in steps. The reply opens at frame 58, with the strongest layout change on frame 59. Longer replies reflow within the column.");
  }
});
