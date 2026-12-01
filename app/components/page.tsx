import ComponentCatalog from './catalog';

import registry from '../../public/registry/index.json';

const title = 'Install the motion from the best launch films';
const description = `${registry.components.length} motion components rebuilt from real product launch films: interfaces, text, data, logos and transitions. Editable React source, each linked to the shot it came from.`;
// Share tags copy this title and description; an openGraph object here would drop the site's share image.
export const metadata = { title, description };

export default function Page() {
  return <ComponentCatalog/>;
}
