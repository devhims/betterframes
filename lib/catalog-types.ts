/** Film attribution in the catalog can refer to a full film, a single frame or a timed cut. */
export interface SourceCredit {
  id: string;
  title?: string;
  film?: string;
  creator?: string;
  company?: string | null;
  page?: string;
  video?: string;
  reference?: string;
  startSeconds?: number;
  endSeconds?: number;
  sampleSeconds?: number;
  startFrame?: number;
}
export interface PreviewPreset {
  id: string;
  name: string;
  tier?: string;
  sourceName?: string;
  clip: string;
  frames?: number;
  source?: Partial<SourceCredit>;
}
export interface ComponentEntry {
  id: string;
  name: string;
  description: string;
  type: string;
  category: string;
  tier: string;
  format: string;
  fps: number;
  frames: number;
  posterFrame: number;
  poster: string;
  clip: string;
  preview: string;
  tags: string[];
  appearance: string[];
  motion: string[];
  roles: string[];
  source?: SourceCredit | null;
  sources: SourceCredit[];
  useCases?: string[];
  presets?: PreviewPreset[];
  company?: string;
  origin?: string;
  edition?: string;
  runtime?: string;
  catalogPosition?: number;
  module?: string;
  assets?: string;
  // The installer swaps film artwork for generated placeholders; the site preview keeps it.
  placeholderImages?: boolean;
}
export interface ReviewedFilm {
  id: string;
  title: string;
  page?: string;
  company?: string | null;
  scope: string;
  components: string[];
  video?: string;
  seconds?: number;
  poster?: string;
  storyboard?: string;
  category?: string;
}
export interface MediaRecord {
  url: string;
  sha256: string;
  frames?: number;
  fps?: number;
}

export interface ComponentAPI {
  props: Record<string, string>;
  dependencies: string[];
  fileCount: number;
  required?: string[];
  requiresAssets?: boolean;
  prepare: boolean;
}

export interface DocumentedComponent extends ComponentEntry {
  defaults?: Record<string, unknown>;
  effectsRenderer?: string;
  typeface?: string;
}
