import assert from 'node:assert/strict';
import test from 'node:test';
import api from '../data/pro-component-api.json' with { type: 'json' };
import previews from '../data/preview-media.json' with { type: 'json' };

test('the editor and context tree expose their content, timing and theme controls', () => {
  const editor = api['animated-code-editor'].props;
  assert.equal(editor.lines, 'string[]');
  assert.equal(editor.errorLine, 'number');
  assert.equal(api['branching-context-tree'].props.rootLabel, 'string');
  for (const id of ['animated-code-editor', 'branching-context-tree'] as const) {
    const props = api[id].props;
    assert.equal(props.frame, 'number');
    assert.equal(props.fps, 'number');
    assert.match(props.brand, /accent: string/);
    for (const ext of ['mp4', 'jpg']) {
      const media = previews['/component-previews/' + id + '.' + ext];
      assert.ok(media.url.endsWith('.' + media.sha256.slice(0, 20) + '.' + ext));
    }
  }
});
