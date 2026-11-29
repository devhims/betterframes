'use client';
import { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { ArrowDownWideNarrow, ArrowRight, Bookmark, ChevronDown, ChevronLeft, ChevronRight, Clock3, Eye, Film, Grid2X2, Layers3, List, Play, Search, SlidersHorizontal, X } from 'lucide-react';
import {FilmPreviewGroup, FilmPreviewMedia, FilmPreviewToggle} from './film-preview';
import CatalogSearchTool from './catalog-search-tool';
import { defaultFilters, motionStyles, pageSize, searchFilms, sortLabels } from '../lib/film-search';
import { Save } from './chrome';
import { useSaved } from './review-state';
import { compact, dateLabel, filmPath } from '../lib/format';

const spotlight = [
  ['FcSzZsEXDFk','An orange ribbon threads app icons and interface cards into a single, continuous reveal.'],
  ['XVTMHdcTcuk','Oversized type, cutout photography, and freehand marks tell the story of a design suite.'],
  ['6aioEoCdBJw','Glowing controls and blue light move through the design canvas to reveal a new Framer.'],
];
function Thumbnail({film, featured = false}) {
  return <FilmPreviewMedia film={film} eager={featured}/>;
}
function Feature({films}) {
  const picks=spotlight.map(([id,text])=>({film:films.find(f=>f.id===id),text})).filter(x=>x.film);
  const [index,setIndex]=useState(0);
  if(!picks.length)return null;
  const {film,text}=picks[index];
  const step=dir=>setIndex((index+dir+picks.length)%picks.length);
  return <section className="spotlight" data-glass-card="" data-glass="warm" aria-label="Featured films">
    <div className="spot-copy">
      <div className="eyebrow"><span className="signal"/> In the spotlight</div>
      <h2>{film.product}</h2><p>{text}</p>
      <div className="spot-action"><Link className="button accent" href={filmPath(film)}><Play size={14} fill="currentColor"/>Watch film</Link>
        <span className="spot-meta"><Clock3 size={13}/>{film.duration}<i/> {film.company}</span></div>
    </div>
    <div className="spot-art">
      <Link href={filmPath(film)} aria-label={'Review '+film.product}><Thumbnail film={film} featured/></Link>
      <div className="pager"><button aria-label="Previous featured film" onClick={()=>step(-1)}><ChevronLeft size={16}/></button>
        <span aria-live="polite">{String(index+1).padStart(2,'0')} <b>/</b> {String(picks.length).padStart(2,'0')}</span>
        <button aria-label="Next featured film" onClick={()=>step(1)}><ChevronRight size={16}/></button>
      </div>
    </div>
  </section>;
}
function Card({film}) {
  return <article className="card" data-glass-card="" data-glass="">
    <div className="card-art"><Link href={filmPath(film)} aria-label={'Review '+film.product}>
      <Thumbnail film={film}/>
      <span className="duration">{film.duration}</span>
    </Link><Save film={film}/></div>
    <div className="card-info"><div className="card-by">{film.company}</div>
      <h3><Link href={filmPath(film)} title={film.title}>{film.product}</Link></h3>
      <div className="card-meta"><span>{film.category}</span>{film.views != null && <><i/><span><Eye size={13}/>{compact(film.views)}</span></>}</div>
    </div>
  </article>;
}
function FilmList({films}) {
  return <table className="film-list" aria-label="Product launch films">
    <thead><tr>
      <th scope="col">Film</th>
      <th scope="col" className="list-style">Motion style</th>
      <th scope="col" className="list-date">Published</th>
      <th scope="col" className="list-views">Views</th>
      <th scope="col" className="list-save">Save</th>
    </tr></thead>
    <tbody>{films.map(film => <tr key={film.id}>
      <td><Link href={filmPath(film)} className="list-film" title={film.title}>
        <span className="card-art"><Thumbnail film={film}/><span className="duration">{film.duration}</span></span>
        <span className="list-identity"><span className="card-by">{film.company}</span>
          <strong>{film.product}</strong><span>{film.category}</span></span>
      </Link></td>
      <td className="list-style">{film.style}</td>
      <td className="list-date">{film.date ? <time dateTime={film.date}>{dateLabel(film.date)}</time> : '—'}</td>
      <td className="list-views" title={film.views == null ? undefined : film.views.toLocaleString('en-US')+' views'}>{film.views == null ? '—' : compact(film.views)}</td>
      <td className="list-save"><Save film={film}/></td>
    </tr>)}</tbody>
  </table>;
}
function Select({label,value,onChange,options,icon}) {
  return <label data-glass="" className={'select '+(value?'selected':'')}>{icon}
    <select aria-label={label} value={value} onChange={e=>onChange(e.target.value)}>
      {options.map(([v,t])=><option value={v} key={v}>{t}</option>)}
    </select><ChevronDown size={13} className="down"/>
  </label>;
}
export default function Library({films,savedOnly=false}) {
  const [saved]=useSaved();
  const [filters, setFilters] = useState(defaultFilters);
  const { query, company, style, sort } = filters;
  const [view,setView]=useState('grid'),[limit,setLimit]=useState(pageSize);
  const search=useRef<HTMLInputElement | null>(null);
  useEffect(()=>{
    function key(e){if(e.key==='/'&&!e.ctrlKey&&!e.metaKey&&!['INPUT','TEXTAREA','SELECT'].includes(document.activeElement?.tagName ?? "")){e.preventDefault();search.current?.focus();}}
    window.addEventListener('keydown',key);return ()=>window.removeEventListener('keydown',key);
  },[]);
  const companies=useMemo(()=>[...new Set<string>(films.map(f=>f.company).filter(Boolean))].sort(),[films]);
  const collection = savedOnly ? films.filter(film => saved.has(film.id)) : films;
  const listed = searchFilms(collection, filters);
  function applyFilters(next) {
    setFilters(next);
    setLimit(pageSize);
  }
  function change(key, value) {
    applyFilters(current => ({ ...current, [key]: value }));
  }
  function clear() {
    applyFilters(current => ({ ...defaultFilters, sort: current.sort }));
  }
  const active=Boolean(query||style||company);
  return <FilmPreviewGroup className="wrap" revision={listed.slice(0,limit).map(f=>f.id).join(',')} view={view}>
    {!savedOnly && <CatalogSearchTool films={films} companies={companies} applyFilters={applyFilters}/>}
    <section className="intro"><div className="kicker"><span className="line"/> {savedOnly?'Personal collection':'Motion design references'}</div>
      <h1>{savedOnly?'Saved product launch films':'Launch Video Catalog'}</h1>
      <p>{savedOnly?'Your shortlist of motion-led product launch films, saved in this browser.':'Explore motion-led product launch films from software and SaaS companies. See how they introduce products and features with animated interfaces, kinetic type, and image collage.'}</p>
    </section>
    {!savedOnly&&<Feature films={films}/>}
    <section className="catalog" aria-label="Film collection">
      <div className="library-heading"><div className="section-title"><h2>{savedOnly?'Your shortlist':'All films'}</h2><span className="total" aria-live="polite">{listed.length}</span></div>
        <div className="view-switch" data-glass="" aria-label="Display mode"><FilmPreviewToggle className=""/><button aria-label="Grid view" aria-pressed={view==='grid'} onClick={()=>setView('grid')}><Grid2X2 size={16}/></button><button aria-label="List view" aria-pressed={view==='list'} onClick={()=>setView('list')}><List size={17}/></button></div>
      </div>
      <div className="toolbar"><label className="search" data-glass=""><Search size={17}/><input ref={search} aria-label="Search films" placeholder="Search films or companies…" value={query} onChange={e=>change('query',e.target.value)}/>{query?<button aria-label="Clear search" onClick={()=>change('query','')}><X size={14}/></button>:<kbd>/</kbd>}</label>
        <Select label="Filter by company" value={company} onChange={v=>change('company',v)} options={[[ '', 'All companies'],...companies.map(c=>[c,c])]} icon={<SlidersHorizontal size={15}/>}/>
        <Select label="Filter by motion style" value={style} onChange={v=>change('style',v)} options={[[ '', 'Motion style'],...motionStyles.map(c=>[c,c])]} icon={<Layers3 size={15}/>}/>
        <div className="sort"><Select label="Sort films" value={sort} onChange={v=>change('sort',v)} options={Object.entries(sortLabels)} icon={<ArrowDownWideNarrow size={16}/>}/></div>
      </div>
      {active&&<div className="filter-status">{listed.length} {listed.length===1?'match':'matches'} <button onClick={clear}>Clear filters <X size={12}/></button></div>}
      {listed.length?(view==='list'?<FilmList films={listed.slice(0,limit)}/>:
        <div className="cards grid">{listed.slice(0,limit).map(f=><Card key={f.id} film={f}/>)}</div>):
        <div className="empty">{savedOnly&&!saved.size?<Bookmark/>:<Search/>}<h3>{savedOnly&&!saved.size?'Your shortlist starts here':'No matching films'}</h3><p>{savedOnly&&!saved.size?'Bookmark a film in the library to keep it here.':'Try another company, style, or search term.'}</p>{active?<button className="button outline" onClick={clear}>Clear filters</button>:<Link className="button outline" href="/">Browse library <ArrowRight size={14}/></Link>}</div>}
      {listed.length>0&&<div className="more"><span>Showing {Math.min(limit,listed.length)} of {listed.length} films</span>{limit<listed.length&&<button className="button outline" onClick={()=>setLimit(limit+12)}>Load more films <ChevronDown size={15}/></button>}</div>}
    </section>
  </FilmPreviewGroup>;
}
