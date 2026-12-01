import {publishedPreview} from '../../../lib/preview-media.ts';
import LiquidPageClient from './liquid-page-client';

// Resolve media URLs on the server, so the browser bundle doesn't include the whole media manifest.
const backdrop = publishedPreview('/component-posters/fabric-studio-background-backdrop.webp');
const backdropClip = publishedPreview('/component-previews/fabric-studio-background.mp4');

// softEntrance: glass opens, resizes and moves without springy overshoot (film and component pages).
export default function LiquidPage(props: {children: React.ReactNode; homepage?: boolean; staticGlass?: boolean; softEntrance?: boolean}) {
  return <LiquidPageClient {...props} backdrop={backdrop} backdropClip={backdropClip}/>;
}
