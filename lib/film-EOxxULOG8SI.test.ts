import assert from 'node:assert/strict';
import test from 'node:test';
import reviews from '../data/film-segments.json' with { type: 'json' };
import media from '../data/preview-media.json' with { type: 'json' };
import entries from '../data/pro-previews.json' with { type: 'json' };

test('EOxxULOG8SI keeps standalone clips aligned with their original film ranges', () => {
  const review = reviews['EOxxULOG8SI'];
  const candidates = review.segments.filter((row) => 'decision' in row && (row.decision === 'Needs refinement' || row.decision === 'Built'));
  const picked = candidates.filter((row) => 'pick' in row && row.pick);
  assert.ok(review.objective && review.editorialPattern);
  assert.ok(picked.length && picked.length < candidates.length);
  const catalog = entries.filter((item) => item.source?.id === 'EOxxULOG8SI');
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

test('verified previews use the reviewed encodes and film timing for chromatic-edge-wave', () => {
  {
    const row = reviews['EOxxULOG8SI'].segments.find(r => 'motionReview' in r && 'preview' in r && r.preview === '/components/chromatic-edge-wave/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 10);
    assert.equal(row.motionReview.referencePeakFrame, 11);
    assert.equal(media['/component-previews/chromatic-edge-wave.mp4'].sha256, 'f1bf0c5cade44c29323f318286daa0e8b044ec2af354cb3a0f0a660b842e4e75');
    assert.equal(media['/component-previews/chromatic-edge-wave.png'].sha256, '9b3fe567ccda4922c5fcd4b9d1262a110cb6f2cbc79112876db167d54f591bd5');
  }
  {
    const row = reviews['EOxxULOG8SI'].segments.find(r => 'motionReview' in r && 'preview' in r && r.preview === '/components/trading-day-dashboard-assembly/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 58);
    assert.equal(row.motionReview.referencePeakFrame, 58);
    assert.equal(media['/component-previews/trading-day-dashboard-assembly.mp4'].sha256, '50bb25eaabab09addf0f6bd3780bb78ac1c8b3bfcce4ef9370aad96c1591bcd4');
    assert.equal(media['/component-previews/trading-day-dashboard-assembly.png'].sha256, 'df2996835ca6c205872daeee60f5030a72213103b2f02d56377d89700f706f2c');
    assert.equal(row.note, "The scattered cards assemble on the film cut. The report values remain readable over the supplied panel color.");
  }
  {
    const row = reviews['EOxxULOG8SI'].segments.find(r => 'motionReview' in r && 'preview' in r && r.preview === '/components/rotating-channel-placements/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 23);
    assert.equal(row.motionReview.referencePeakFrame, 87);
    assert.equal(media['/component-previews/rotating-channel-placements.mp4'].sha256, '11ac1634da9e4b3a8336ccdf6b9ac31f3115aae2af20f40dc0f980325cab8981');
    assert.equal(media['/component-previews/rotating-channel-placements.png'].sha256, '190ae672072989eb35ee05e4b0ca3a59627ef34fb8acb89193f2a19bd75049bd');
    assert.equal(row.note, "The channel surfaces rotate into view. Labels adapt to the local cards even when the surrounding colors change.");
  }
  {
    const row = reviews['EOxxULOG8SI'].segments.find(r => 'motionReview' in r && 'preview' in r && r.preview === '/components/local-listing-rank-change/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 156);
    assert.equal(row.motionReview.referencePeakFrame, 158);
    assert.equal(media['/component-previews/local-listing-rank-change.mp4'].sha256, 'a9f0a16ebb1aa305a377868fb8842e7a08d091ebecc3accfb9b1c8f6581bf189');
    assert.equal(media['/component-previews/local-listing-rank-change.png'].sha256, '82a3f61832f240d7620ac813787eaedaa5d20413f7dd9406a446fd1cbaa3cd54');
    assert.equal(row.note, "The selected result moves into position while the row labels adapt to the list surface.");
  }
  {
    const row = reviews['EOxxULOG8SI'].segments.find(r => 'motionReview' in r && 'preview' in r && r.preview === '/components/same-hour-across-two-days/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 30);
    assert.equal(row.motionReview.referencePeakFrame, 30);
    assert.equal(media['/component-previews/same-hour-across-two-days.mp4'].sha256, '7315100ed15856e03d7cc756317b748ad219c3eca63a182fee0fd97f269e9c38');
    assert.equal(media['/component-previews/same-hour-across-two-days.png'].sha256, 'f6d7319b4d62c62fb283096ef823048f34547df76780bbdaab429414b4919a7e');
    assert.equal(row.note, "The same day and hour travel into the close-up. The numbers adapt to the selected panel.");
  }
  {
    const row = reviews['EOxxULOG8SI'].segments.find(r => 'motionReview' in r && 'preview' in r && r.preview === '/components/story-ads-to-handset-trio/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 50);
    assert.equal(row.motionReview.referencePeakFrame, 50);
    assert.equal(media['/component-previews/story-ads-to-handset-trio.mp4'].sha256, 'fdd5fa2571694e50cb5f15b0b4f12ac979f40c78fe6454f897e8fba3972f8760');
    assert.equal(media['/component-previews/story-ads-to-handset-trio.png'].sha256, '452922bccdb83eb7b35de723ec4abbd85fec3eb1eac8b623bfbf479c4b182d77');
  }
});
