import { getFilms } from '../../../lib/catalog';
import { mockCatalog } from '../../../lib/mock-components';
import HomeC from '../../../components/mockups/home-c';

export const metadata = { title: 'Mockup C' };
export default function Page() {
  return <HomeC {...mockCatalog(getFilms())}/>;
}
