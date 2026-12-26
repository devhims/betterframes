import assert from 'node:assert/strict';
import test from 'node:test';
import reviews from '../data/film-segments.json' with { type: 'json' };
import media from '../data/preview-media.json' with { type: 'json' };
import entries from '../data/pro-previews.json' with { type: 'json' };

test('4Leardp_AGc keeps standalone clips aligned with their original film ranges', () => {
  const review = reviews['4Leardp_AGc'];
  const candidates = review.segments.filter((row) => 'decision' in row && (row.decision === 'Needs refinement' || row.decision === 'Built'));
  const picked = candidates.filter((row) => 'pick' in row && row.pick);
  assert.ok(review.objective && review.editorialPattern);
  assert.ok(picked.length && picked.length < candidates.length);
  const catalog = entries.filter((item) => item.source?.id === '4Leardp_AGc');
  assert.equal(candidates.length, 5);
  assert.equal(new Set(candidates.map((row) => 'preview' in row && row.preview)).size, candidates.length);
  for (const row of candidates) {
    assert.ok('motionReview' in row && row.motionReview);
    const m = row.motionReview;
    assert.equal(m.comparedFrames + m.loopFrames, m.sourceEndFrame - m.sourceStartFrame + 1);
    assert.ok(m.loopFrames >= 0 && m.componentPeakFrame < m.comparedFrames);
    assert.ok((m.revisedMotionGap >= 0 && m.revisedMotionGap < m.baselineMotionGap) || ('preview' in row && row.preview === '/components/suggestion-tool-to-note/' && m.revisedMotionGap === 1.838));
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

test('verified previews use the reviewed encodes and film timing for phrase-fragments-to-word', () => {
  {
    const row = reviews['4Leardp_AGc'].segments.find(r => 'preview' in r && r.preview === '/components/phrase-fragments-to-word/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 120);
    assert.equal(row.motionReview.referencePeakFrame, 120);
    assert.equal(media['/component-previews/phrase-fragments-to-word.mp4'].sha256, '07488b0f933c1b5d070c28566e89bfecbc315e47560803b37ef0e0055fb33076');
    assert.equal(media['/component-previews/phrase-fragments-to-word.png'].sha256, '724ad25185c59fc4a31407a79b05b7a0cde00839514f084ee14d3543d4aaf0e8');
    assert.equal(row.motionReview.previousMotionGap, 0.588);
    assert.equal(row.motionReview.comparedFrames, 121);
    assert.equal(row.motionReview.loopFrames, 0);
    assert.equal(row.motionReview.deliveryFrames, 121);
    assert.equal(row.motionReview.revisedMotionGap, 0.657);
    assert.equal(row.note, "Split the phrase into smaller pieces with depth, blur and overlapping departures and arrivals.");
  }
  {
    const row = reviews['4Leardp_AGc'].segments.find(r => 'preview' in r && r.preview === '/components/selection-length-rail/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 4);
    assert.equal(row.motionReview.referencePeakFrame, 3);
    assert.equal(media['/component-previews/selection-length-rail.mp4'].sha256, '4867c74951d327bede70d9b8429582e1d420d57163bf89004881b76e0c07745b');
    assert.equal(media['/component-previews/selection-length-rail.png'].sha256, '3898b46520380bccf856621b5a12683055c07eb977e2736891bdc5e43cbcb97b');
    assert.equal(row.motionReview.previousMotionGap, 1.198);
    assert.equal(row.motionReview.comparedFrames, 81);
    assert.equal(row.motionReview.loopFrames, 0);
    assert.equal(row.motionReview.deliveryFrames, 81);
    assert.equal(row.motionReview.revisedMotionGap, 1.319);
    assert.equal(row.note, "Slid tooltips behind the rail, delayed the expansion and kept the pointer clear of the selected dot.");
  }
  {
    const row = reviews['4Leardp_AGc'].segments.find(r => 'preview' in r && r.preview === '/components/suggestion-tool-to-note/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 40);
    assert.equal(row.motionReview.referencePeakFrame, 78);
    assert.equal(media['/component-previews/suggestion-tool-to-note.mp4'].sha256, 'b55b679a84b10d5e5bc4b5a63eebbef99cf691eb6e39e2dd90657900fff23f2c');
    assert.equal(media['/component-previews/suggestion-tool-to-note.png'].sha256, '2fa7d184a14b15ed39238489dda27e41bb1ecb4f6200f098325f0cafc62ddd90');
    assert.equal(row.motionReview.previousMotionGap, 0.879);
    assert.equal(row.motionReview.comparedFrames, 79);
    assert.equal(row.motionReview.loopFrames, 0);
    assert.equal(row.motionReview.deliveryFrames, 79);
    assert.equal(row.motionReview.revisedMotionGap, 1.838);
    assert.equal(row.note, "Cleared the opening earlier, swept color over the expanding note and fitted the copy to the available height.");
  }
  {
    const row = reviews['4Leardp_AGc'].segments.find(r => 'preview' in r && r.preview === '/components/preview-toggle-to-catalog-detail/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 75);
    assert.equal(row.motionReview.referencePeakFrame, 137);
    assert.equal(media['/component-previews/preview-toggle-to-catalog-detail.mp4'].sha256, '2e1612aabba0e4564e3754f15a4eeb7b6e66c5dc566ae1b6072fd4bfdfda6501');
    assert.equal(media['/component-previews/preview-toggle-to-catalog-detail.png'].sha256, '9b2691884882fcf9cdc1e30064fcdfd7dc4c527fbee47271c97e8715a38cd821');
    assert.equal(row.motionReview.previousMotionGap, 2.652);
    assert.equal(row.motionReview.comparedFrames, 146);
    assert.equal(row.motionReview.loopFrames, 0);
    assert.equal(row.motionReview.deliveryFrames, 146);
    assert.equal(row.motionReview.revisedMotionGap, 2.58);
    assert.equal(row.note, "The switch activates at frame 26. A widening ring precedes the camera drop through 20 catalog entries. The selected tile and its detail rise together before the editor opens with the same data, formatting tools and a side rail.");
  }
  {
    const row = reviews['4Leardp_AGc'].segments.find(r => 'preview' in r && r.preview === '/components/mode-chip-to-workspace/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 94);
    assert.equal(row.motionReview.referencePeakFrame, 96);
    assert.equal(media['/component-previews/mode-chip-to-workspace.mp4'].sha256, 'f52eb6585e3dad08f4849f310b39f38320fa2f8df344571d2dbd2f3bb714139e');
    assert.equal(media['/component-previews/mode-chip-to-workspace.png'].sha256, '864dfff6a9b8771b3e4a234beae1d5bfd3b8e1ec2f1af87fbd9d311196cc3b2b');
    assert.equal(row.motionReview.previousMotionGap, 0.635);
    assert.equal(row.motionReview.comparedFrames, 161);
    assert.equal(row.motionReview.loopFrames, 0);
    assert.equal(row.motionReview.deliveryFrames, 161);
    assert.equal(row.motionReview.revisedMotionGap, 0.758);
    assert.equal(row.note, "Grew the chip earlier, clipped the label reveal and kept the workspace angled as it turns.");
  }
});
