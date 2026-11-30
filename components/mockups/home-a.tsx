'use client';
import { useEffect, useMemo, useState } from 'react';
import { ArrowRight, ChevronDown, Play, Search } from 'lucide-react';
import { motionStyles, searchFilms } from '../../lib/film-search';
import { clock } from '../../lib/mock-components';
import { FilmCard, Install, MoreLink, Poster } from './kit';
import { ComponentCard, Preview } from './kit-preview';

export function Breakdown({ film, byslug }) {
  const [active, setActive] = useState(0);
  const [auto, setAuto] = useState(true);
  useEffect(() => {
    if (!auto) return;
    const t = setInterval(() => setActive(i => (i + 1) % film.parts.length), 2800);
    return () => clearInterval(t);
  }, [auto, film.parts.length]);
  const part = film.parts[active];
  const component = byslug[part.slug];
  const pct = s => `${Math.min(97, Math.max(3, (s / film.seconds) * 100))}%`;
  return <div className="a-player">
    <a href={`/films/${film.id}/`}><Poster film={film} playing eager/></a>
    <div className="a-timeline">
      <div className="a-track">
        <span className="rail"/><span className="progress" style={{ width: pct(part.at) }}/>
        {film.parts.map((p, i) => <button key={p.slug} type="button" style={{ left: pct(p.at) }} aria-pressed={i === active}
          aria-label={`${byslug[p.slug].name} at ${clock(p.at)}`} onClick={() => { setAuto(false); setActive(i); }}>
          <span>{clock(p.at)}</span></button>)}
      </div>
      <div className="a-legend"><span>0:00</span><span>{film.duration}</span></div>
      <div className="a-active">
        <Preview slug={part.slug} small/>
        <div>
          <h3>{component.name}{component.pro && <span className="mk-pro">Pro</span>}<small>at {clock(part.at)}</small></h3>
          <p>{component.blurb}</p>
          <Install slug={part.slug}/>
        </div>
      </div>
    </div>
  </div>;
}

export default function HomeA({ films, components }) {
  const byslug = useMemo(() => Object.fromEntries(components.map(c => [c.slug, c])), [components]);
  const featured = films.find(f => f.id === 'FcSzZsEXDFk') || films[0];
  const [query, setQuery] = useState('');
  const [style, setStyle] = useState('');
  const [built, setBuilt] = useState('');
  const [sort, setSort] = useState('views');
  const [limit, setLimit] = useState(12);
  const listed = searchFilms(films, { query, company: '', style, sort }).filter(f => !built || f.parts.some(p => p.slug === built));
  const companies = new Set(films.map(f => f.company)).size;
  const popular = [...components].sort((a, b) => b.films - a.films).slice(0, 4);

  return <div className="mk-wrap">
    <section className="a-hero">
      <div>
        <span className="mk-eyebrow"><span className="dot"/>Film of the week</span>
        <h1>{featured.product}, <em>broken down.</em></h1>
        <p className="lead">{featured.parts.length} components in {featured.duration}. Watch the film, then install the motion behind it.</p>
        <div className="cta">
          <a className="mk-btn primary" href={`/films/${featured.id}/`}><Play size={14} fill="currentColor"/>Watch film</a>
          <a className="mk-btn ghost" href="#components">Browse components</a>
        </div>
        <div className="a-facts">
          <div><strong>{films.length}</strong><span>launch films</span></div>
          <div><strong>{components.length}</strong><span>components</span></div>
          <div><strong>{companies}</strong><span>companies</span></div>
        </div>
      </div>
      <Breakdown film={featured} byslug={byslug}/>
    </section>

    <section id="catalog">
      <div className="mk-section-head">
        <div><h2>Catalog <span className="mk-count">{listed.length}</span></h2><p>Every launch film, tagged with the components it is built from.</p></div>
      </div>
      <div className="a-toolbar">
        <label className="mk-input"><Search size={14}/><input value={query} onChange={e => { setQuery(e.target.value); setLimit(12); }} placeholder="Search films or companies"/></label>
        <div className="mk-pill-tabs" role="group" aria-label="Motion style">
          {['', ...motionStyles.slice(0, 4)].map(s => <button key={s} type="button" aria-pressed={style === s} onClick={() => { setStyle(s); setLimit(12); }}>{s || 'All'}</button>)}
        </div>
        <span className="spacer"/>
        <select className="mk-select" aria-label="Built with" value={built} onChange={e => { setBuilt(e.target.value); setLimit(12); }}>
          <option value="">Built with: any</option>
          {components.map(c => <option key={c.slug} value={c.slug}>{c.name} ({c.films})</option>)}
        </select>
        <select className="mk-select" aria-label="Sort" value={sort} onChange={e => setSort(e.target.value)}>
          <option value="views">Most viewed</option><option value="date">Newest</option><option value="length">Shortest</option>
        </select>
      </div>
      <div className="mk-grid">{listed.slice(0, limit).map(f => <FilmCard key={f.id} film={f} byslug={byslug} active={built}/>)}</div>
      {limit < listed.length && <div className="a-more"><button type="button" className="mk-btn ghost" onClick={() => setLimit(limit + 12)}>Show more films <ChevronDown size={15}/></button></div>}
    </section>

    <section className="a-comps" id="components">
      <div className="mk-section-head">
        <div><h2>Components from these films</h2><p>Copy the motion you just watched. Free and Pro, installed with the shadcn CLI.</p></div>
        <MoreLink>All {components.length} components</MoreLink>
      </div>
      <div className="mk-grid">{popular.map(c => <ComponentCard key={c.slug} component={c}/>)}</div>
    </section>
  </div>;
}
