import { notFound } from 'next/navigation';
import { getAlternateCuts, getFilmComponents, getFilms } from '../../../lib/catalog';
import FilmDetail from '../../../components/film-detail';

import segmentReviews from '../../../data/film-segments.json';

export const dynamicParams=false;
export function generateStaticParams(){return getFilms().map(f=>({id:f.id}));}
export async function generateMetadata({params}: PageProps<'/film/[id]'>) {
  const {id}=await params;const film=getFilms().find(f=>f.id===id);
  if(!film)return {};
  const title = film.product + ' — Product launch film';
  const style = film.style.charAt(0).toLowerCase() + film.style.slice(1);
  const description = `Watch the product launch film for ${film.product}. See ${style} in the original film.`;
  return {
    title,
    description,
    openGraph: {type:'article', siteName:'Better Frames', title, description, images:['https://i.ytimg.com/vi/'+film.id+'/hqdefault.jpg']},
  };
}
export default async function FilmPage({params}: PageProps<'/film/[id]'>) {
  const {id}=await params; const films=getFilms(); const index=films.findIndex(f=>f.id===id);
  if(index<0)notFound();
  return <FilmDetail segmentReview={segmentReviews[id] ?? null} components={getFilmComponents(id)} alternateCuts={getAlternateCuts(id)} key={id} film={films[index]} previous={films[index-1]} next={films[index+1]}/>;
}
