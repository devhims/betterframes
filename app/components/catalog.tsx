import LiquidPage from '../../components/mockups/liquid/liquid-page';
import registry from '../../public/registry/index.json';
import ComponentSearch from './search';

export default function ComponentCatalog({originals = false}) {
  const items = originals ? registry.components.filter(item => item.collection === 'project') : registry.components;
  const components = items.map(({
    id, name, type, category, collection, posterFrame, tier, tags, useCases, motion, appearance, roles, company,
    origin, source, sources, frames, fps, poster, clip, preview, description, format,
    module, assets, motionReview, edition, presets,
  }) => ({
    id, name, type, category, collection, posterFrame, tier, tags, useCases, motion, appearance, roles, company,
    origin, source, sources, frames, fps, poster, clip, preview, description, format,
    module, assets, motionReview, edition, presets,
  }));

  return <LiquidPage homepage><ComponentSearch components={components} originals={originals}/></LiquidPage>;
}
