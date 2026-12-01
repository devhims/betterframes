import LiquidPage from '../../components/mockups/liquid/liquid-page';
import registry from '../../public/registry/index.json';
import {cardPoster} from '../../lib/preview-media.ts';
import Account from './account';

export const metadata = {
  title:'Your account',
  description:'Get Better Frames Pro, manage your install key and set up the Pro registry.',
  robots:{index:false},
};

// A few Pro shots for the purchase card. They are chosen at build time from the published registry.
const showcase = ['looping-ribbon-backdrop', 'four-point-star-flare', 'avatar-accessory-carousel', 'responsive-headline-resize'];

export default function AccountPage() {
  const pro = registry.components.filter(item => item.tier === 'pro');
  const posters = showcase.map(id => pro.find(item => item.id === id)).filter(item => item !== undefined)
    .map(item => ({id:item.id, name:item.name, poster:cardPoster(item.poster).poster}));
  return <LiquidPage homepage staticGlass>
    <Account proCount={pro.length} freeCount={registry.components.length - pro.length} posters={posters}
      exampleId="looping-ribbon-backdrop"/>
  </LiquidPage>;
}
