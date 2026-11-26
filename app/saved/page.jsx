import { getFilmSummaries } from '../../lib/catalog';
import Library from '../../components/library';
export const metadata = {
  title: 'Saved product launch films',
  description: 'Your personal shortlist of motion-led product launch films from the Better Frames library, saved in this browser.',
};
export default function Saved(){return <Library films={getFilmSummaries()} savedOnly/>;}
