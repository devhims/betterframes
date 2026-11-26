'use client';
import { useEffect, useMemo, useState } from 'react';
import { ArrowUpRight, Bookmark, ChevronDown, Search } from 'lucide-react';
import InstallCommand from '../install-command';
import { searchFilms } from '../../lib/film-search';
import { clock } from '../../lib/mock-components';
import { Chips, Poster, Preview } from './kit';

export default function HomeB({ films, components }) {
  const byslug = useMemo(() => Object.fromEntries(components.map(c => [c.slug, c])), [components]);
  const [query, setQuery] = useState('');
  const [sort, setSort] = useState('views');
  const [limit, setLimit] = useState(20);
  const listed = searchFilms(films, { query, company: '', style: '', sort });
  const rows = listed.slice(0, limit);
  const [selectedId, setSelectedId] = useState(films[0].id);
  const selected = listed.find(f => f.id === selectedId) || rows[0] || films[0];

  useEffect(() => {
    function key(e) {
      if (['INPUT', 'SELECT', 'TEXTAREA'].includes(document.activeElement?.tagName ?? "")) return;
      if (!['ArrowDown', 'ArrowUp', 'j', 'k'].includes(e.key)) return;
      e.preventDefault();
      const i = rows.findIndex(f => f.id === selected.id);
      const next = rows[Math.max(0, Math.min(rows.length - 1, i + (e.key === 'ArrowDown' || e.key === 'j' ? 1 : -1)))];
      if (next) setSelectedId(next.id);
    }
    window.addEventListener('keydown', key);
    return () => window.removeEventListener('keydown', key);
  }, [rows, selected.id]);

  return <div className="mk-wrap" id="catalog">
    <div className="b-top">
      <div><h1>Catalog <span className="mk-count">{listed.length} films</span></h1>
        <p>Pick a film to see the components it is built from.</p></div>
      <div className="tools">
        <label className="mk-input"><Search size={14}/><input value={query} onChange={e => setQuery(e.target.value)} placeholder="Search films, companies, components"/></label>
        <select className="mk-select" aria-label="Sort" value={sort} onChange={e => setSort(e.target.value)}>
          <option value="views">Most viewed</option><option value="date">Newest</option><option value="length">Shortest</option><option value="name">A–Z</option>
        </select>
      </div>
    </div>
    <div className="b-layout">
      <div>
        <table className="b-table">
          <colgroup><col style={{ width: '40%' }}/><col className="style-col" style={{ width: '22%' }}/><col className="chips-col" style={{ width: '28%' }}/><col style={{ width: '10%' }}/></colgroup>
          <thead><tr><th>Film</th><th className="style-col">Category</th><th className="chips-col">Built with</th><th className="len">Length</th></tr></thead>
          <tbody>{rows.map(f => <tr key={f.id} aria-selected={f.id === selected.id} onClick={() => setSelectedId(f.id)} onMouseEnter={() => setSelectedId(f.id)}>
            <td><div className="b-film"><Poster film={f} playing={f.id === selected.id}/><div style={{ minWidth: 0 }}><strong>{f.product}</strong><small>{f.company}</small></div></div></td>
            <td className="style-col">{f.category}</td>
            <td className="chips-col"><div className="chips"><Chips film={f} byslug={byslug} limit={2}/></div></td>
            <td className="len">{f.duration}</td>
          </tr>)}</tbody>
        </table>
        {limit < listed.length && <div className="a-more"><button type="button" className="mk-btn ghost" onClick={() => setLimit(limit + 20)}>Show more films <ChevronDown size={15}/></button></div>}
      </div>
      <aside className="b-panel" aria-live="polite">
        <Poster film={selected} playing eager/>
        <div className="body">
          <h2>{selected.product}</h2>
          <p className="meta">{selected.company} · {selected.duration} · {selected.category}</p>
          <h3>Components in this film</h3>
          <ul className="b-parts b-list">{selected.parts.map(p => <li key={p.slug}>
            <Preview slug={p.slug} small/>
            <strong>{byslug[p.slug].name} {byslug[p.slug].pro && <span className="mk-pro">Pro</span>}</strong>
            <time>{clock(p.at)}</time>
            {byslug[p.slug].pro ? <a href={'/components/'+p.slug+'/'}>View preview</a> : <InstallCommand id={p.slug} compact/>}
          </li>)}</ul>
          <div className="actions">
            <a className="mk-btn primary" href={`/film/${selected.id}/`}>Open film <ArrowUpRight size={14}/></a>
            <button type="button" className="mk-btn ghost"><Bookmark size={14}/>Save</button>
          </div>
          <p className="b-hint"><kbd>↑</kbd><kbd>↓</kbd> to browse films</p>
        </div>
      </aside>
    </div>
  </div>;
}
