import assert from 'node:assert/strict';
import test from 'node:test';
import api from '../data/free-component-api.json' with { type: 'json' };

test('the exported controls let editors change the selected content alongside the list', () => {
  assert.equal(api['expanding-file-tree'].props.files, 'string[]');
  const calendar = api['inline-calendar-popover'].props;
  assert.equal(calendar.days, 'string[]');
  assert.equal(calendar.selectedDay, 'string');
  assert.equal(calendar.timeLabel, 'string');
  const team = api['team-directory-carousel'].props;
  assert.equal(team.names, 'string[]');
  assert.equal(team.roles, 'string[]');
  const tone = api['writing-tone-selector'].props;
  assert.equal(tone.styles, 'string[]');
  assert.equal(tone.selectedStyle, 'string');
});
