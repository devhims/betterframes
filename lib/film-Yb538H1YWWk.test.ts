import assert from 'node:assert/strict';
import test from 'node:test';
import reviews from '../data/film-segments.json' with { type: 'json' };
import media from '../data/preview-media.json' with { type: 'json' };
import entries from '../data/pro-previews.json' with { type: 'json' };

test('Yb538H1YWWk keeps standalone clips aligned with their original film ranges', () => {
  const review = reviews['Yb538H1YWWk'];
  const candidates = review.segments.filter((row) => 'decision' in row && (row.decision === 'Needs refinement' || row.decision === 'Built'));
  const picked = candidates.filter((row) => 'pick' in row && row.pick);
  assert.ok(review.objective && review.editorialPattern);
  assert.ok(picked.length && picked.length < candidates.length);
  const catalog = entries.filter((item) => item.source?.id === 'Yb538H1YWWk');
  assert.equal(candidates.length, 4);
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

test('verified previews use the reviewed encodes and film timing for world-anchored-survey-reveal', () => {
  {
    const row = reviews['Yb538H1YWWk'].segments.find(r => 'motionReview' in r && 'preview' in r && r.preview === '/components/world-anchored-survey-reveal/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 60);
    assert.equal(row.motionReview.referencePeakFrame, 411);
    assert.equal(media['/component-previews/world-anchored-survey-reveal.mp4'].sha256, '00795d928e6284cc89a121451fcdfb0ae34594d56c2c9b4676a07cd1f6a80764');
    assert.equal(media['/component-previews/world-anchored-survey-reveal.png'].sha256, 'c32487fa3530ba845aa2b62be1f88414645d692b9b8ba316d54184d9aa7c2680');
    assert.equal(row.motionReview.previousMotionGap, 2.226);
    assert.equal(row.motionReview.comparedFrames, 434);
    assert.equal(row.motionReview.loopFrames, 0);
    assert.equal(row.motionReview.deliveryFrames, 434);
    assert.equal(row.motionReview.revisedMotionGap, 1.69);
    assert.equal(row.note, "An irregular shell of particles spreads from the world anchor. Check the early glow and the fragments near the edges.");
  }
  {
    const row = reviews['Yb538H1YWWk'].segments.find(r => 'motionReview' in r && 'preview' in r && r.preview === '/components/district-to-survey-site/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 42);
    assert.equal(row.motionReview.referencePeakFrame, 42);
    assert.equal(media['/component-previews/district-to-survey-site.mp4'].sha256, 'ca64c9bee53c72843cf54470ddde45b459bb797491834e6a117d5442490c92d0');
    assert.equal(media['/component-previews/district-to-survey-site.png'].sha256, '54995301c8850470eb5faa24832f179da2ee87087d6d310e9d5b8f6c9b28b491');
    assert.equal(row.motionReview.previousMotionGap, 0.406);
    assert.equal(row.motionReview.comparedFrames, 63);
    assert.equal(row.motionReview.loopFrames, 0);
    assert.equal(row.motionReview.deliveryFrames, 63);
    assert.equal(row.motionReview.revisedMotionGap, 0.779);
    assert.equal(row.note, "The opening starts wider. A river and road lead to the site across the two cuts.");
  }
  {
    const row = reviews['Yb538H1YWWk'].segments.find(r => 'motionReview' in r && 'preview' in r && r.preview === '/components/descending-courtyard-pass/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 1);
    assert.equal(row.motionReview.referencePeakFrame, 166);
    assert.equal(media['/component-previews/descending-courtyard-pass.mp4'].sha256, '863e1ed68bdae1a9c75489d9b2bedff8fbebb917a84f75d52c70d008fa88c318');
    assert.equal(media['/component-previews/descending-courtyard-pass.png'].sha256, '1d0dbad3cb9c15082aded65226692cea89cb55e40abd46a49cdd3b89f4482b32');
    assert.equal(row.motionReview.previousMotionGap, 1.553);
    assert.equal(row.motionReview.comparedFrames, 185);
    assert.equal(row.motionReview.loopFrames, 0);
    assert.equal(row.motionReview.deliveryFrames, 185);
    assert.equal(row.motionReview.revisedMotionGap, 1.112);
    assert.equal(row.note, "A stepped tower now anchors the approach. The editable study adds rows of windows, pitched roofs, courts, trees and cast shadows. Camera speed stays steady through the descent. The architecture and terrain remain stylized.");
  }
  {
    const row = reviews['Yb538H1YWWk'].segments.find(r => 'motionReview' in r && 'preview' in r && r.preview === '/components/descending-mast-detail/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 149);
    assert.equal(row.motionReview.referencePeakFrame, 181);
    assert.equal(media['/component-previews/descending-mast-detail.mp4'].sha256, '918b5d6921a06258e560c7b5200e3b383ac171ed939cba565d655a02340a8764');
    assert.equal(media['/component-previews/descending-mast-detail.png'].sha256, 'c592f3851283e929516e105026abb220eeb5713aa6c688aa4aa78e872e270fcb');
    assert.equal(row.motionReview.previousMotionGap, 0.392);
    assert.equal(row.motionReview.comparedFrames, 218);
    assert.equal(row.motionReview.loopFrames, 0);
    assert.equal(row.motionReview.deliveryFrames, 218);
    assert.equal(row.motionReview.revisedMotionGap, 0.714);
    assert.equal(row.note, "The distant hillside holds while the near canopy moves. Deck spacing and diameters vary down the mast.");
  }
});
