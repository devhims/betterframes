import { getFilms } from '../../../lib/catalog';
import { mockCatalog } from '../../../lib/mock-components';
import HomeB from '../../../components/mockups/home-b';

export const metadata = { title: 'Mockup B' };
export default function Page() {
  return <HomeB {...mockCatalog(getFilms())}/>;
}
