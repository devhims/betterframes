import { getFilmSummaries } from '../lib/catalog';
import { withHomepagePoster } from '../lib/featured-poster.ts';
import { homepageCatalog } from '../lib/homepage-catalog.ts';
import registry from '../public/registry/index.json';
import HomeF from '../components/mockups/home-f';

// The counts come from the catalog at build time, like the hero and the share image.
const films = getFilmSummaries().map(film => withHomepagePoster(film));
const catalog = homepageCatalog(films, registry.components);
const title = 'Better Frames: Learn motion from the best launch films';
const description = `Watch how great products launch, then install the motion behind them. ${catalog.films.length} launch films from software companies, rebuilt shot by shot as React components.`;

export const metadata = {
  title: { absolute: title },
  description,
  openGraph: { type: 'website', siteName: 'Better Frames', title, description },
};

export default function Home() {
  return <HomeF homepage componentCount={registry.components.length} {...catalog}/>;
}
