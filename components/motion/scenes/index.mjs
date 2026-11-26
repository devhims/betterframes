import * as theme_hue_slider from './theme-hue-slider.mjs';
import * as voice_personas from './voice-personas.mjs';
import * as file_tree_cascade from './file-tree-cascade.mjs';
import * as authorship_citation from './authorship-citation.mjs';
import * as task_conveyor from './task-conveyor.mjs';
import * as tone_picker from './tone-picker.mjs';
import * as connector_orbit from './connector-orbit.mjs';
import * as record_ruler from './record-ruler.mjs';
import * as schedule_popover from './schedule-popover.mjs';
import * as people_rail from './people-rail.mjs';
import * as ripple_headline from './ripple-headline.mjs';
import * as assistant_status from './assistant-status.mjs';
import * as exchange from './naming-exchange.mjs';
import * as prompt from './connect-prompt.mjs';

// Append a film scene here when the owner moves it from Pro to Free.
export const additionalFilmScenes = [];

export const motionLibrary = [
  theme_hue_slider,
  voice_personas,
  file_tree_cascade,
  authorship_citation,
  task_conveyor,
  tone_picker,
  connector_orbit,
  record_ruler,
  schedule_popover,
  people_rail,
  ripple_headline,
  exchange,
  prompt,
  assistant_status,
  ...additionalFilmScenes,
];
export const moduleUrl = id => '/registry/' + id + '.mjs';
