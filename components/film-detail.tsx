'use client';
import type {FilmComponentCard, getFilms, getRecordedFilms} from '../lib/catalog';
import type segmentReviews from '../data/film-segments.json';
// A YouTube film, or a film with its own recording that plays from the media host.
type Film = ReturnType<typeof getFilms>[number] | ReturnType<typeof getRecordedFilms>[number];
type SegmentReview = (typeof segmentReviews)[keyof typeof segmentReviews];
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, ArrowRight, ArrowUpRight, CalendarDays, Check, ChevronLeft, ChevronRight, Clock3, Eye, Link2, MessageCircle, ThumbsUp } from 'lucide-react';
import { Save } from './chrome';
import FilmBreakdown from './film-breakdown';
import FilmSegmentReview from './film-segment-review';
import {readFilmHash} from '../lib/film-segment';
import FilmComponentGallery from './film-component-gallery';
import SourcePlayer from './source-player';
import { dateLabel, filmPath } from '../lib/format';

export default function FilmDetail({film,previous,next,components=[],alternateCuts=[],segmentReview=null}: {film: Film; previous?: Film; next?: Film; components?: FilmComponentCard[]; alternateCuts?: {page:string; title:string}[]; segmentReview?: SegmentReview | null}) {
  const [copied,setCopied]=useState('');
  const [start,setStart]=useState(0);
  const [stop, setStop] = useState<number | null>(null);
  const breakdown = segmentReview && 'sequences' in segmentReview ? segmentReview : null;
  const [reviewAvailable,setReviewAvailable]=useState<boolean | null>(null);
  const reviewSrc = '/api/review-footage/' + film.id + '.mp4';
  useEffect(() => {
    if (!segmentReview) return;
    if (!['localhost','127.0.0.1','[::1]'].includes(location.hostname)) {
      setReviewAvailable(false);
      return;
    }
    const controller = new AbortController();
    fetch(reviewSrc, {method:'HEAD', signal:controller.signal})
      .then(response => setReviewAvailable(response.ok && Boolean(response.headers.get('content-type')?.startsWith('video/'))))
      .catch(() => { if (!controller.signal.aborted) setReviewAvailable(false); });
    return () => controller.abort();
  }, [segmentReview, reviewSrc]);
  useEffect(()=>{
    const seek=()=>{
      const rows = breakdown ? [...breakdown.segments, ...breakdown.sequences] : [];
      const {time,row} = readFilmHash(location.hash, rows);
      setStart(time);
      setStop(row?.end ?? null);
    };
    seek();window.addEventListener('hashchange',seek);
    return ()=>window.removeEventListener('hashchange',seek);
  },[film.id, breakdown]);
  const watch=film.url ? film.url+(start?'&t='+Math.floor(start)+'s':'') : null;
  const recording='video' in film ? film.video : null;
  const related='related' in film ? film.related : [];
  useEffect(()=>{if(!copied)return;const t=setTimeout(()=>setCopied(''),3000);return ()=>clearTimeout(t);},[copied]);
  async function share(){
    try{await navigator.clipboard.writeText(location.origin+filmPath(film)+location.hash);setCopied('Copied');}
    catch{setCopied('Use the address bar to copy this link');}
  }
  const belowPlayer = <div className="film-below-player">
      <div className="detail-actions">{watch && <a className="mk-btn primary" href={watch} target="_blank" rel="noreferrer">Watch on YouTube <ArrowUpRight size={15}/></a>}<Save film={film} full/><button className="mk-btn ghost" data-glass="" onClick={share}>{copied==='Copied'?<Check size={15}/>:<Link2 size={15}/>} {copied||'Copy link'}</button></div>
      {alternateCuts.map(cut => <p key={cut.page}><Link className="back" href={cut.page}>Watch the alternate cut · {cut.title} ↗</Link></p>)}
      {related.map(link => <p key={link.page}><Link className="back" href={link.page}>{link.title} →</Link></p>)}
      {breakdown && reviewAvailable === false && <FilmBreakdown review={breakdown}/>}
      <FilmComponentGallery items={components} segments={breakdown ? [...breakdown.segments, ...breakdown.sequences] : segmentReview?.segments}/>
  </div>;
  const details = <aside className="facts" data-glass="warm"><h2>Film details</h2><dl>
      {film.company && <><dt>Company / brand</dt><dd>{film.ycCompanyUrl ? <a href={film.ycCompanyUrl} target="_blank" rel="noreferrer" aria-label={film.company+' on Y Combinator'}>{film.company} <ArrowUpRight size={13}/></a> : film.company}</dd></>}<dt>Original video title</dt><dd>{film.title}</dd>{film.channel && <><dt>Published by</dt><dd>{film.channelId?<a href={'https://www.youtube.com/channel/'+film.channelId} target="_blank" rel="noreferrer">{film.channel} <ArrowUpRight size={13}/></a>:film.channel}</dd></>}
      {film.category && <><dt>Category</dt><dd>{film.category}</dd></>}{film.date && <><dt>Published</dt><dd><CalendarDays size={15}/>{dateLabel(film.date)}</dd></>}<dt>Duration</dt><dd><Clock3 size={15}/>{film.duration}</dd>
    </dl>{film.views != null && <><h3>YouTube engagement</h3><div className="metric"><span><Eye size={15}/> Views</span><strong>{film.views.toLocaleString('en-US')}</strong></div><div className="metric"><span><ThumbsUp size={15}/> Likes</span><strong>{film.likes?.toLocaleString('en-US') ?? 'Unavailable'}</strong></div><div className="metric"><span><MessageCircle size={15}/> Comments</span><strong>{film.comments?.toLocaleString('en-US') ?? 'Unavailable'}</strong></div><small>Counts checked {dateLabel(film.checked)}</small></>}</aside>;
  return <div className="mk-wrap detail film-detail">
    <div className="detail-nav"><Link className="back" href="/"><ArrowLeft size={15}/>Film library</Link>
      <div className="sequence">{previous&&<Link href={filmPath(previous)} aria-label={'Previous film: '+previous.product}><ChevronLeft size={15}/> Previous</Link>}{next&&<Link href={filmPath(next)} aria-label={'Next film: '+next.product}>Next <ChevronRight size={15}/></Link>}</div></div>
    <div className="detail-title"><div className="kicker"><span className="line"/>{film.company ? film.company + ' · ' : ''}Product launch film</div><h1>{film.product}</h1><p>{film.title}</p></div>
    {reviewAvailable
      ? <FilmSegmentReview film={film} review={segmentReview} src={reviewSrc} onSelectTime={setStart}
          belowPlayer={belowPlayer} details={details}/>
      : <div className="detail-grid"><div>
          <div className="film-screen-frame" data-glass=""><div className="screen">{segmentReview && reviewAvailable === null ? null : recording ?
            <SourcePlayer key={film.id} src={recording} title={film.product} poster={film.poster} clip={film.previewClip}/> : film.embeddable ?
            <iframe title={film.title} src={'https://www.youtube-nocookie.com/embed/'+film.id+'?autoplay=1&mute=1&playsinline=1&rel=0&start='+Math.floor(start)+(stop === null ? '' : '&end='+Math.ceil(stop))} allow="autoplay; encrypted-media; picture-in-picture; fullscreen" referrerPolicy="strict-origin-when-cross-origin" allowFullScreen/> :
            <a className="external-player" href={watch ?? undefined} target="_blank" rel="noreferrer">
              <img src={film.poster} alt={film.product+' film poster'}/>
              <span>Play full film on YouTube <ArrowUpRight size={14}/></span>
            </a>
          }</div></div>
          {belowPlayer}
        </div>{details}</div>}
    {next && <Link className="next-film" data-glass-card="" data-glass="" href={filmPath(next)}>
      <div><span>Next film</span><h2>{next.product}</h2></div><ArrowRight size={20}/>
    </Link>}
  </div>;
}
