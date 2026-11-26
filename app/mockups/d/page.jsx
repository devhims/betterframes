import { getFilms } from '../../../lib/catalog';
import { mockCatalog } from '../../../lib/mock-components';
import HomeD from '../../../components/mockups/home-d';

export const metadata = { title: 'Mockup D' };
export default function Page() {
  return <HomeD {...mockCatalog(getFilms())}/>;
}
