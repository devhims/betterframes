import { getFilms } from '../../../lib/catalog';
import { mockCatalog } from '../../../lib/mock-components';
import HomeE from '../../../components/mockups/home-e';

export const metadata = { title: 'Mockup E' };
export default function Page() {
  return <HomeE {...mockCatalog(getFilms())}/>;
}
