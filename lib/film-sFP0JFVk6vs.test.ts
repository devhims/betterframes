import assert from 'node:assert/strict';
import test from 'node:test';
import reviews from '../data/film-segments.json' with { type: 'json' };
import media from '../data/preview-media.json' with { type: 'json' };
import entries from '../data/pro-previews.json' with { type: 'json' };

test('sFP0JFVk6vs keeps standalone clips aligned with their original film ranges', () => {
  const review = reviews['sFP0JFVk6vs'];
  const candidates = review.segments.filter((row) => 'decision' in row && (row.decision === 'Needs refinement' || row.decision === 'Built'));
  const picked = candidates.filter((row) => 'pick' in row && row.pick);
  assert.ok(review.objective && review.editorialPattern);
  assert.ok(picked.length && picked.length < candidates.length);
  const catalog = entries.filter((item) => item.source?.id === 'sFP0JFVk6vs');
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

test('verified previews use the reviewed encodes and film timing for selection-to-bold-toolbar', () => {
  {
    const row = reviews['sFP0JFVk6vs'].segments.find(r => 'motionReview' in r && 'preview' in r && r.preview === '/components/selection-to-bold-toolbar/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 40);
    assert.equal(row.motionReview.referencePeakFrame, 40);
    assert.equal(media['/component-previews/selection-to-bold-toolbar.mp4'].sha256, '4cc6cea957126a7a71bffef2ec5643e0388b5bf360bd3565176623ace603cd60');
    assert.equal(media['/component-previews/selection-to-bold-toolbar.png'].sha256, '4ee5b27cc4aaf4f21f51b7c10cec5648f16df90931b79435fe7724718d3dea36');
    assert.equal(row.note, "The toolbar follows the selected word. Label and highlight colors adjust to the replacement background.");
  }
  {
    const row = reviews['sFP0JFVk6vs'].segments.find(r => 'motionReview' in r && 'preview' in r && r.preview === '/components/brand-swatch-coordinate-grid/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 4);
    assert.equal(row.motionReview.referencePeakFrame, 4);
    assert.equal(media['/component-previews/brand-swatch-coordinate-grid.mp4'].sha256, 'bd628393537ed67d403ea6a4ca48c7f6e5332bda3b5cdb58c46e08b18f6ca53a');
    assert.equal(media['/component-previews/brand-swatch-coordinate-grid.png'].sha256, '4c93af640190e453afc1e701207544fff353c6afc18759b157219e1a6b8ef5c8');
    assert.equal(row.note, "The selected text cuts to the palette on frame four. The toolbar highlight adapts to the selected paper.");
  }
  {
    const row = reviews['sFP0JFVk6vs'].segments.find(r => 'motionReview' in r && 'preview' in r && r.preview === '/components/brief-to-branded-slide-rail/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 60);
    assert.equal(row.motionReview.referencePeakFrame, 60);
    assert.equal(media['/component-previews/brief-to-branded-slide-rail.mp4'].sha256, 'd309865182e03f9122e8032115f29e9b2522c341e79bf65c25b30230b649b0bc');
    assert.equal(media['/component-previews/brief-to-branded-slide-rail.png'].sha256, 'd37bf0701a00bcecf7a6c0e4ad3d55682eefc90b46288da596ddf29d8d983ee6');
  }
  {
    const row = reviews['sFP0JFVk6vs'].segments.find(r => 'motionReview' in r && 'preview' in r && r.preview === '/components/account-brief-to-personalized-deck/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 148);
    assert.equal(row.motionReview.referencePeakFrame, 163);
    assert.equal(media['/component-previews/account-brief-to-personalized-deck.mp4'].sha256, '4da99104f1cfe9f51746080455f59f3546a318179a9ad45e2fe9c1128422eac6');
    assert.equal(media['/component-previews/account-brief-to-personalized-deck.png'].sha256, '9af44a7cf97f0e27da79a8a0218a41810501a57f65e03722498613107f8034a4');
  }
  {
    const row = reviews['sFP0JFVk6vs'].segments.find(r => 'motionReview' in r && 'preview' in r && r.preview === '/components/feature-chapter-tile-boards/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 159);
    assert.equal(row.motionReview.referencePeakFrame, 159);
    assert.equal(media['/component-previews/feature-chapter-tile-boards.mp4'].sha256, '5a2b4a2040bb3db3ced083b214cac818b0d4f8eb38d18b6ff109d9550fcc4c25');
    assert.equal(media['/component-previews/feature-chapter-tile-boards.png'].sha256, 'd9c33de24d352c82b56085acdaa5f080c5334785f076aa7d2830443e51e5c303');
    assert.equal(row.note, "The camera crosses three feature boards. Initials now respond to the fill of each individual tile.");
  }
  {
    const row = reviews['sFP0JFVk6vs'].segments.find(r => 'motionReview' in r && 'preview' in r && r.preview === '/components/one-message-across-deck-themes/');
    assert.ok(row && 'motionReview' in row && row.motionReview);
    assert.equal(row.decision, 'Built');
    assert.equal(row.motionReview.componentPeakFrame, 132);
    assert.equal(row.motionReview.referencePeakFrame, 132);
    assert.equal(media['/component-previews/one-message-across-deck-themes.mp4'].sha256, '7c8c95e9304f1e2715dd2f0cbbdfdc6ed45d62340c799de583d83f462778b01e');
    assert.equal(media['/component-previews/one-message-across-deck-themes.png'].sha256, '848a213e36a15e2e27035d93d1dcd69e434703285ab376221ee44b23b5138bfc');
  }
});
