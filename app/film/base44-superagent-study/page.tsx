import Link from 'next/link';
import {ArrowLeft} from 'lucide-react';
import {filmClip, getFilmComponents} from '../../../lib/catalog';
import FilmComponentGallery from '../../../components/film-component-gallery';
import SourcePlayer from './source-player';
import {sourceFilm} from '../../../components/motion/base44/source.ts';
import studies from '../../../data/source-studies.json';
import {filmPoster, publishedPreview} from '../../../lib/preview-media.ts';

export const metadata = { title: 'Base44 Superagent · Lordy Visuals' };

export default function Page() {
  const study = studies.find(film => film.page === sourceFilm.page);
  if (!study) throw new Error("Missing Base44 study");
  return <div className="mk-wrap film-study">
    <div className="detail-nav"><Link className="back" href="/#catalog"><ArrowLeft size={15}/>Film library</Link></div>
    <header className="detail-title"><h1>{sourceFilm.film}</h1>
      <p>A motion study by {sourceFilm.creator}. An assistant introduces itself, connects its tools, and takes a brief.</p></header>
    <div className="film-screen-frame" data-glass=""><SourcePlayer src={publishedPreview(sourceFilm.video)} poster={filmPoster(study.poster).poster} clip={filmClip(sourceFilm.id)}/></div>
    <FilmComponentGallery items={getFilmComponents(sourceFilm.id)}/>
    <Link className="back" href="/components/base44/">Play the greeting, reply, and prompt sequence →</Link>
  </div>;
}
