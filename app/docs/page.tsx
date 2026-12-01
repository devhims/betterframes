import LiquidPage from '../../components/mockups/liquid/liquid-page';
import registry from '../../public/registry/index.json';
import Guide from './guide';
import {detailPoster} from '../../lib/preview-media.ts';

export const metadata = {
  title:'Component documentation',
  description:'Install your first Better Frames component, use it in React, and install Free components from their registry URLs.',
};

export default function Docs() {
  const {name, poster, clip, frames, fps} = registry.components.find(item => item.id === 'deployment-status-card')!;
  return <LiquidPage homepage staticGlass><Guide example={{name, poster:detailPoster(poster), clip, frames, fps}}/></LiquidPage>;
}
