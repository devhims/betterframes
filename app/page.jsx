import { getFilmSummaries } from '../lib/catalog';
import { homepageCatalog } from '../lib/homepage-catalog.mjs';
import registry from '../public/registry/index.json';
import HomeF from '../components/mockups/home-f';

const title = 'Launch Video Catalog · Motion-led product launch films';
const description = 'Browse motion-led product launch films from software and SaaS companies. Explore animated interfaces, kinetic typography, and image collage, with playable components from credited films.';

export const metadata = {
  title,
  description,
  openGraph: { type: 'website', siteName: 'Better Frames', title, description },
};

export default function Home() {
  return <HomeF homepage componentCount={registry.components.length} {...homepageCatalog(getFilmSummaries(), registry.components)}/>;
}
