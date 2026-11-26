import { getFilms } from '../../../lib/catalog';
import { mockCatalog } from '../../../lib/mock-components';
import HomeA from '../../../components/mockups/home-a';

export const metadata = { title: 'Mockup A' };
export default function Page() {
  return <HomeA {...mockCatalog(getFilms())}/>;
}
