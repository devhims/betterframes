import {getFilmSummaries} from '../../../lib/catalog';

export const dynamic = 'force-static';

export function GET() {
  return Response.json(getFilmSummaries().map(film => film.id));
}
