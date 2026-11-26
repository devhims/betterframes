import { getFilms } from '../../../lib/catalog';
import { mockCatalog } from '../../../lib/mock-components';
import LiquidHome from '../../../components/mockups/home-f';

export const metadata = { title: 'Mockup F' };
export default function Page() {
  return <LiquidHome {...mockCatalog(getFilms())}/>;
}
