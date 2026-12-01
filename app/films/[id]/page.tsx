import { notFound } from 'next/navigation';
import { getAlternateCuts, getFilmComponents, getFilms, getRecordedFilms } from '../../../lib/catalog';
import FilmDetail from '../../../components/film-detail';

import segmentReviews from '../../../data/film-segments.json';

// YouTube films use their video ID. Films with their own recording use a name from their title.
export const dynamicParams=false;
export function generateStaticParams(){return [...getFilms().map(f=>({id:f.id})), ...getRecordedFilms().map(f=>({id:f.slug}))];}
// "Watch Ramp's launch film and the 18 motion components rebuilt from it."
// Films without components yet name their motion style instead.
function filmDescription(product: string, id: string, style = '') {
  const count = getFilmComponents(id).length;
  const film = `Watch ${product}${product.endsWith('s') ? '’' : '’s'} launch film`;
  if (count) return `${film} and the ${count} motion ${count === 1 ? 'component' : 'components'} rebuilt from it.`;
  return style ? `${film}, with ${style.charAt(0).toLowerCase() + style.slice(1)}.` : film + '.';
}
export async function generateMetadata({params}: PageProps<'/films/[id]'>) {
  const {id}=await params;
  const recorded=getRecordedFilms().find(f=>f.slug===id);
  if(recorded){
    const title = recorded.product + ' — Product launch film';
    const description = filmDescription(recorded.product, recorded.id);
    return {title, description, openGraph: {type:'article', siteName:'Better Frames', title, description, images:[recorded.poster]}};
  }
  const film=getFilms().find(f=>f.id===id);
  if(!film)return {};
  const title = film.product + ' — Product launch film';
  const description = filmDescription(film.product, film.id, film.style);
  return {
    title,
    description,
    openGraph: {type:'article', siteName:'Better Frames', title, description, images:['https://i.ytimg.com/vi/'+film.id+'/hqdefault.jpg']},
  };
}
export default async function FilmPage({params}: PageProps<'/films/[id]'>) {
  const {id}=await params;
  const recorded=getRecordedFilms(); const r=recorded.findIndex(f=>f.slug===id);
  if(r>=0){
    const film=recorded[r];
    return <FilmDetail segmentReview={segmentReviews[film.id] ?? null} components={getFilmComponents(film.id)} alternateCuts={getAlternateCuts(film.id)} key={film.id} film={film} previous={recorded[r-1]} next={recorded[r+1]}/>;
  }
  const films=getFilms(); const index=films.findIndex(f=>f.id===id);
  if(index<0)notFound();
  return <FilmDetail segmentReview={segmentReviews[id] ?? null} components={getFilmComponents(id)} alternateCuts={getAlternateCuts(id)} key={id} film={films[index]} previous={films[index-1]} next={films[index+1]}/>;
}
