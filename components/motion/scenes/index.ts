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

export const moduleUrl = (id: string) => '/registry/' + id + '.mjs';

export async function loadScene(id: string): Promise<MotionScene> {
  if (!/^[a-z0-9-]+$/.test(id)) throw Error('Invalid scene ID');
  return import(/* webpackIgnore: true */ /* turbopackIgnore: true */ moduleUrl(id));
}
