import {getFilmSummaries} from '../../../lib/catalog';
import {filmPath} from '../../../lib/format';
import {homepageCatalog} from '../../../lib/homepage-catalog.ts';
import registry from '../../../public/registry/index.json';
import FilmTracker from './tracker';

export const metadata = {title:'Film tracker'};
export default function Page() {
  const {films} = homepageCatalog(getFilmSummaries(),registry.components);
  const byId = new Map(registry.components.map(c => [c.id,c]));
  const rows = films.map(f => ({
    id:f.id, title:f.title, company:f.company, page:filmPath(f), poster:f.poster,
    alternateTitles:f.alternateTitles || [], product:f.product,
    components:f.parts.flatMap(({slug}) => {
      const component = byId.get(slug);
      return component ? [{name:component.name, href:component.preview}] : [];
    }),
  }));
  return <FilmTracker films={rows}/>;
}
