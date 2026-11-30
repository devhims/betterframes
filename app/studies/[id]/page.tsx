import Link from 'next/link';
import {notFound} from 'next/navigation';
import {ArrowLeft} from 'lucide-react';
import films from '../../../data/source-studies.json';
import {filmClip, getAlternateCuts, getFilmComponents} from '../../../lib/catalog';
import FilmComponentGallery from '../../../components/film-component-gallery';
import SourcePlayer from '../../film/base44-superagent-study/source-player';
import {filmPoster, publishedPreview} from '../../../lib/preview-media.ts';

export const dynamicParams=false;
export function generateStaticParams(){return films.filter(f=>f.id!=='005').map(({id})=>({id}));}
export async function generateMetadata({params}: PageProps<'/studies/[id]'>){const {id}=await params;return {title:films.find(f=>f.id===id)?.title};}
export default async function Page({params}: PageProps<'/studies/[id]'>){
  const {id}=await params, film=films.find(f=>f.id===id);
  if(!film)notFound();
  return <div className="mk-wrap film-study">
    <div className="detail-nav"><Link className="back" href="/#catalog"><ArrowLeft size={15}/>Film library</Link>
      <Link className="back" href="/components/reviewed/">Film tracker</Link></div>
    <header className="detail-title"><h1>{film.title}</h1><p>{film.scope}</p></header>
    {film.video && <div className="film-screen-frame" data-glass=""><SourcePlayer key={film.id} src={publishedPreview(film.video)}
      title={film.title} poster={filmPoster(film.poster).poster} clip={filmClip(film.id)}/></div>}
    {getAlternateCuts(id).map(cut => <p key={cut.page}><Link className="back" href={cut.page}>Watch the alternate cut · {cut.title} ↗</Link></p>)}
    <FilmComponentGallery items={getFilmComponents(id)}/>
  </div>;
}
