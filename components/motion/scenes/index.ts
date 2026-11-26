import type {ComponentEntry, SourceCredit} from '../../../lib/catalog-types.ts';

type SceneOptions = Record<string, string | number | string[]>;
export interface MotionScene {
  component: Pick<ComponentEntry, 'id' | 'name' | 'type' | 'category' | 'frames' | 'fps' | 'posterFrame' | 'motion' | 'appearance' | 'roles'> & {
    source?: SourceCredit;
    typeface?: string;
    effectsRenderer?: string;
    origin?: string;
    overlay?: boolean;
    propertyFrames?: Record<string, number>;
    presets?: {id:string; defaults?:SceneOptions; frames?:number; source?:Partial<SourceCredit>}[];
  };
  defaults: SceneOptions;
  draw(ctx: CanvasRenderingContext2D, seconds: number, options?: SceneOptions): void;
  prepare?: () => Promise<boolean>;
}

import * as theme_hue_slider from './theme-hue-slider.ts';
import * as voice_personas from './voice-personas.ts';
import * as file_tree_cascade from './file-tree-cascade.ts';
import * as authorship_citation from './authorship-citation.ts';
import * as task_conveyor from './task-conveyor.ts';
import * as tone_picker from './tone-picker.ts';
import * as connector_orbit from './connector-orbit.ts';
import * as record_ruler from './record-ruler.ts';
import * as schedule_popover from './schedule-popover.ts';
import * as people_rail from './people-rail.ts';
import * as ripple_headline from './ripple-headline.ts';
import * as assistant_status from './assistant-status.ts';
import * as exchange from './naming-exchange.ts';
import * as prompt from './connect-prompt.ts';

// Append a film scene here when the owner moves it from Pro to Free.
export const additionalFilmScenes: MotionScene[] = [];

export const motionLibrary: MotionScene[] = [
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
export const moduleUrl = (id: string) => '/registry/' + id + '.mjs';
