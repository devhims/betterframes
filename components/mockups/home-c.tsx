'use client';
import { useMemo, useState } from 'react';
import { Check, ChevronDown, Search, X } from 'lucide-react';
import { motionStyles, searchFilms } from '../../lib/film-search';
import { FilmCard, Install, MoreLink } from './kit';
import { Preview } from './kit-preview';

function Option({ on, label, count, onClick }) {
  return <button type="button" className="c-opt" aria-pressed={on} onClick={onClick}>
    <span className="box">{on && <Check size={11} strokeWidth={3}/>}</span>{label}<span className="n">{count}</span>
  </button>;
}

export default function HomeC({ films, components }) {
  const byslug = useMemo(() => Object.fromEntries(components.map(c => [c.slug, c])), [components]);
  const groups = useMemo(() => {
    const g: Record<string, (typeof components)[number][]> = {};
    for (const c of components) (g[c.category] ||= []).push(c);
    return Object.entries(g);
  }, [components]);
  const [picked, setPicked] = useState(['split-text']);
  const [style, setStyle] = useState('');
  const [query, setQuery] = useState('');
  const [limit, setLimit] = useState(12);
  const toggle = slug => { setLimit(12); setPicked(p => p.includes(slug) ? p.filter(s => s !== slug) : [...p, slug]); };
  const base = searchFilms(films, { query, company: '', style, sort: 'views' });
  const listed = base.filter(f => picked.every(s => f.parts.some(p => p.slug === s)));
  const one = picked.length === 1 ? byslug[picked[0]] : null;
  const styleCount = s => searchFilms(films, { query: '', company: '', style: s, sort: 'views' }).length;

  return <div className="mk-wrap" id="catalog">
    <div className="c-top">
      <div><h1>Launch film catalog <span className="mk-count">{films.length} films</span></h1>
        <p>Filter by the components a film is built with, then install them.</p></div>
      <MoreLink>Browse all components</MoreLink>
    </div>
    <div className="c-layout">
      <aside className="c-side" aria-label="Filters">
        <label className="mk-input"><Search size={14}/><input value={query} onChange={e => setQuery(e.target.value)} placeholder="Filter films"/></label>
        {groups.map(([group, items]) => <div key={group}>
          <h4>{group === groups[0][0] ? 'Built with · ' + group : group}</h4>
          {items.map(c => <Option key={c.slug} on={picked.includes(c.slug)} label={c.name} count={c.films} onClick={() => toggle(c.slug)}/>)}
        </div>)}
        <h4>Motion style</h4>
        {motionStyles.map(s => <Option key={s} on={style === s} label={s} count={styleCount(s)} onClick={() => { setStyle(style === s ? '' : s); setLimit(12); }}/>)}
      </aside>
      <div>
        {one && <div className="c-feature">
          <Preview slug={one.slug}/>
          <div>
            <span className="mk-eyebrow">Component · {one.category}</span>
            <h2>{one.name}{one.pro && <span className="mk-pro">Pro</span>}</h2>
            <p>{one.blurb} Seen in {one.films} launch films.</p>
            <div className="row"><Install slug={one.slug}/><a className="mk-btn ghost" href="/docs/">Docs</a></div>
          </div>
        </div>}
        <div className="c-status">
          <span><strong>{listed.length}</strong> {listed.length === 1 ? 'film' : 'films'}{picked.length ? ' built with ' : ''}{picked.map(s => byslug[s].name).join(' + ')}</span>
          {picked.map(s => <button key={s} type="button" className="mk-chip on" onClick={() => toggle(s)}>{byslug[s].name}<X size={12}/></button>)}
          {(picked.length > 0 || style) && <button type="button" className="mk-link" onClick={() => { setPicked([]); setStyle(''); }}>Clear all</button>}
        </div>
        <div className="mk-grid cols-3">{listed.slice(0, limit).map(f => <FilmCard key={f.id} film={f} byslug={byslug} limit={3} active={picked[0]}/>)}</div>
        {limit < listed.length && <div className="a-more"><button type="button" className="mk-btn ghost" onClick={() => setLimit(limit + 12)}>Show more films <ChevronDown size={15}/></button></div>}
      </div>
    </div>
  </div>;
}
