import assert from 'node:assert/strict';
import test from 'node:test';
import reviews from '../data/film-segments.json' with { type: 'json' };
import media from '../data/preview-media.json' with { type: 'json' };
import entries from '../data/pro-previews.json' with { type: 'json' };

test('vK-hX1ScTUs keeps standalone clips aligned with their original film ranges', () => {
  const review = reviews['vK-hX1ScTUs'];
  const candidates = review.segments.filter((row) => 'decision' in row && (row.decision === 'Needs refinement' || row.decision === 'Built'));
  const picked = candidates.filter((row) => 'pick' in row && row.pick);
  assert.ok(review.objective && review.editorialPattern);
  assert.ok(picked.length && picked.length < candidates.length);
  const catalog = entries.filter((item) => item.source?.id === 'vK-hX1ScTUs');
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

test('verified previews use the reviewed encodes and film timing', () => {
  {
    const row = reviews['vK-hX1ScTUs'].segments.find(r => 'preview' in r && r.preview === '/components/gathered-particle-shell/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 107);
    assert.equal(row.motionReview.referencePeakFrame, 107);
    assert.equal(media['/component-previews/gathered-particle-shell.mp4'].sha256, 'bf64ce01611adb090d08d3bc99271937d9973e7b024c4f8be243425cdc582b54');
    assert.equal(media['/component-previews/gathered-particle-shell.png'].sha256, '4a1d6a9f858036ffa4934156e86c59f97debf8790c2b1d82d7d865075a6127f5');
  }
});

test('verified previews use the reviewed encodes and film timing for reference-cards-into-generation-node', () => {
  {
    const row = reviews['vK-hX1ScTUs'].segments.find(r => 'motionReview' in r && 'preview' in r && r.preview === '/components/reference-cards-into-generation-node/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 79);
    assert.equal(row.motionReview.referencePeakFrame, 34);
    assert.equal(media['/component-previews/reference-cards-into-generation-node.mp4'].sha256, '2a8ce6aab2ac2f5ff168fc1afc36d391bdeb3be97b872583657c4c37e996bd24');
    assert.equal(media['/component-previews/reference-cards-into-generation-node.png'].sha256, 'd4b5ea2e444de13c6337af4087f153a582d1954a8625dcb55940da457951875f');
  }
  {
    const row = reviews['vK-hX1ScTUs'].segments.find(r => 'motionReview' in r && 'preview' in r && r.preview === '/components/shared-prompt-to-paired-variants/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 53);
    assert.equal(row.motionReview.referencePeakFrame, 51);
    assert.equal(media['/component-previews/shared-prompt-to-paired-variants.mp4'].sha256, 'eab4e38e5dd53d59efb703a923af101c1907967cb1fc9fbdd454794130f0c0bf');
    assert.equal(media['/component-previews/shared-prompt-to-paired-variants.png'].sha256, '7cde5b39ce4b061589ca10d7b8ab034bc8e1f795c1438202620e5fc095b3a063');
  }
  {
    const row = reviews['vK-hX1ScTUs'].segments.find(r => 'motionReview' in r && 'preview' in r && r.preview === '/components/branching-storyboard-pullback/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 93);
    assert.equal(row.motionReview.referencePeakFrame, 64);
    assert.equal(media['/component-previews/branching-storyboard-pullback.mp4'].sha256, '519f020ba3e21d2c4ab48a25e0a20f4f8c926c2b64a5a8ba9c6a5b7ad8c179d5');
    assert.equal(media['/component-previews/branching-storyboard-pullback.png'].sha256, '5acafcd2639bb7d70399a0491b421181dcb613d74c8333c226ca8f962f0fe8ae');
  }
  {
    const row = reviews['vK-hX1ScTUs'].segments.find(r => 'motionReview' in r && 'preview' in r && r.preview === '/components/shared-effect-across-client-workspaces/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 81);
    assert.equal(row.motionReview.referencePeakFrame, 81);
    assert.equal(media['/component-previews/shared-effect-across-client-workspaces.mp4'].sha256, 'c8a68301d57252a532f5b5d26cc32f50e77b19970f5a4793862664c161dd9aa1');
    assert.equal(media['/component-previews/shared-effect-across-client-workspaces.png'].sha256, 'a968b5ca31e24f9b9856be820ad2d1ed10053f255160d5ebb399ef107091ec2c');
  }
  {
    const row = reviews['vK-hX1ScTUs'].segments.find(r => 'motionReview' in r && 'preview' in r && r.preview === '/components/client-workspaces-to-mosaic/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 22);
    assert.equal(row.motionReview.referencePeakFrame, 11);
    assert.equal(media['/component-previews/client-workspaces-to-mosaic.mp4'].sha256, '83376a023f8cd86bc1ab3f0d78f4e03502189ac5d267d3a41a005429bafac226');
    assert.equal(media['/component-previews/client-workspaces-to-mosaic.png'].sha256, '79a4d1ff0f2f335d07351df9588943def05197ae379204dec1aecf770de60d0a');
  }
});
