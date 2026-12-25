'use client';
import { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import IntentLink from '../intent-link';
import { ArrowDownWideNarrow, ArrowRight, Bookmark, Check, ChevronDown, Grid2X2, List, Play, Search, SlidersHorizontal, X } from 'lucide-react';
import { motionStyles, searchFilms } from '../../lib/film-search';
import { compact, filmPath } from '../../lib/format';
import { useSaved } from '../review-state';
import { clock } from '../../lib/mock-components';
import CatalogSearchTool from '../catalog-search-tool';
import {FilmPreviewGroup, FilmPreviewToggle} from '../film-preview';
import {catalogBatchMargin} from '../../app/components/preview-visibility';
import { Poster } from './kit';
import {featuredFilmId} from '../../lib/featured-film';

const lengths = {
  short: { label: 'Under 45s', test: s => s < 45 },
  medium: { label: '45s – 75s', test: s => s >= 45 && s <= 75 },
  long: { label: 'Over 75s', test: s => s > 75 },
};
const sorts = { views: 'Most viewed', date: 'Newest', length: 'Shortest', name: 'A–Z' };
// Films load in batches of whole rows, sized to the current column count.
const rowsPerBatch = 4;
const listBatch = 16;

// The single-column homepage has 18px gutters and 10px of glass inside each card.
const mobilePoster = '(max-width: 760px) calc(100vw - 56px)';
const cardSizes = mobilePoster + ', (max-width: 1100px) calc((100vw - 96px) / 3 - 20px), (max-width: 1320px) calc(25vw - 48px), 282px';
const featuredSizes = mobilePoster + ', (max-width: 1100px) calc((100vw - 96px) * 2 / 3 - 4px), (max-width: 1320px) calc(50vw - 60px), 600px';

function useColumns(homepage: boolean) {
  const [cols, setCols] = useState(4);
  useEffect(() => {
    const fit = () => setCols(innerWidth > 1100 ? 4 : innerWidth > 760 ? 3 : homepage ? 1 : 2);
    fit();
    addEventListener('resize', fit);
    return () => removeEventListener('resize', fit);
  }, [homepage]);
  return cols;
}

function SaveButton({ film, saved, toggle, full = false }) {
  const on = saved.has(film.id);
  return <button type="button" className={full ? 'mk-btn ghost' : 'e-save'} aria-pressed={on}
    aria-label={(on ? 'Remove ' : 'Save ') + film.product} title={on ? 'Saved' : 'Save film'}
    onClick={e => { e.preventDefault(); e.stopPropagation(); toggle(film.id); }}>
    <Bookmark size={full ? 14 : 15} fill={on ? 'currentColor' : 'none'}/>{full && (on ? 'Saved' : 'Save')}
  </button>;
}

function PartChips({ film, byslug, active, onPick, limit = 2 }) {
  const shown = film.parts.slice(0, limit);
  const rest = film.parts.length - shown.length;
  return <div className="mk-chips">
    {shown.map(p => <button type="button" key={p.slug} aria-pressed={active.includes(p.slug)} className={'mk-chip' + (active.includes(p.slug) ? ' on' : '')}
      onClick={() => onPick(p.slug)} title={`Show films built with ${byslug[p.slug].name}`}>{byslug[p.slug].name}</button>)}
    {rest > 0 && <span className="mk-chip" title={film.parts.slice(limit).map(p => byslug[p.slug].name).join(', ')}>+{rest}</span>}
  </div>;
}

function Card({ film, byslug, saved, toggle, built, onPick, glass, showParts, homepage }) {
  return <article className="mk-film e-card" data-glass-card="" data-glass={glass ? '' : undefined}>
    <div className="e-thumb">
      <IntentLink href={filmPath(film)} aria-label={`Open ${film.product}`}><Poster film={film} sizes={homepage ? cardSizes : undefined}/><span className="e-play"><Play size={14} fill="currentColor"/></span></IntentLink>
      <SaveButton film={film} saved={saved} toggle={toggle}/>
    </div>
    <div className="mk-film-meta"><h3><IntentLink href={filmPath(film)}>{film.product}</IntentLink></h3>{film.views != null && <span>{compact(film.views)} views</span>}</div>
    <p className="e-sub">{film.company && film.company + ' · '}{film.category}</p>
    {showParts && <PartChips film={film} byslug={byslug} active={built} onPick={onPick}/>}
  </article>;
}

// The film of the week leads the grid as a 2×2 card, so the catalog starts right under the hero.
function Featured({ film, byslug, saved, toggle, onPick, glass, estimated, showParts, homepage }) {
  return <article className="e-feat" data-glass-card="" data-glass={glass ? 'warm' : undefined}>
    <div className="e-thumb">
      <IntentLink href={filmPath(film)} aria-label={`Open ${film.product}, the film of the week`}>
        <Poster film={film} playing eager sizes={homepage ? featuredSizes : "(max-width: 760px) 100vw, (max-width: 1100px) 66vw, 50vw"}/>
        <span className="e-feat-tag"><span className="dot"/>Film of the week</span>
      </IntentLink>
      <SaveButton film={film} saved={saved} toggle={toggle}/>
    </div>
    <div className="e-feat-body">
      <div className="mk-film-meta"><h3><IntentLink href={filmPath(film)}>{film.product}</IntentLink></h3>{film.views != null && <span>{compact(film.views)} views</span>}</div>
      <p className="e-sub">{film.company && film.company + ' · '}{film.category} · {film.duration}</p>
      <p className="e-feat-note">{film.note}</p>
      {showParts && <div className="e-feat-parts" aria-label="Components in this film">
        {film.parts.map(p => <button type="button" key={p.slug} className="mk-chip" onClick={() => onPick(p.slug)} title={`Show films built with ${byslug[p.slug].name}`}>
          {p.at != null && <time title={estimated ? 'Estimated position in the film' : 'Credited moment in the film'}>{estimated ? '≈' : ''}{clock(Math.floor(p.at))}</time>}{byslug[p.slug].name}</button>)}
      </div>}
    </div>
  </article>;
}

function Rows({ films, byslug, saved, toggle, built, onPick, showParts }) {
  return <table className="b-table e-table">
    <colgroup><col/><col className="style-col" style={{ width: '20%' }}/>{showParts && <col className="chips-col" style={{ width: '26%' }}/>}<col style={{ width: '8%' }}/><col style={{ width: '10%' }}/></colgroup>
    <thead><tr><th>Film</th><th className="style-col">Category</th>{showParts && <th className="chips-col">Built with</th>}<th className="len">Length</th><th className="len">Save</th></tr></thead>
    <tbody>{films.map(f => <tr key={f.id}>
      <td><IntentLink className="b-film" href={filmPath(f)}><Poster film={f} sizes="104px"/><span style={{ minWidth: 0 }}><strong>{f.product}</strong><small>{f.company}</small></span></IntentLink></td>
      <td className="style-col">{f.category}</td>
      {showParts && <td className="chips-col"><PartChips film={f} byslug={byslug} active={built} onPick={onPick}/></td>}
      <td className="len">{f.duration}</td>
      <td className="len"><SaveButton film={f} saved={saved} toggle={toggle}/></td>
    </tr>)}</tbody>
  </table>;
}

function FilterMenu({ components, built, setBuilt, company, setCompany, length, setLength, companies, listed, close, clear, showParts }) {
  const [componentQuery, setComponentQuery] = useState('');
  const visibleComponents = components.filter(c => c.name.toLowerCase().includes(componentQuery.trim().toLowerCase()));
  const total = listed.length;
  const counts = new Map();
  for (const film of listed) {
    for (const part of film.parts) counts.set(part.slug, (counts.get(part.slug) || 0) + 1);
  }
  const toggle = slug => setBuilt(b => b.includes(slug) ? b.filter(s => s !== slug) : [...b, slug]);
  return <div className="e-menu" role="dialog" aria-label="Filters">
    <div className="e-menu-body" style={showParts ? undefined : {gridTemplateColumns:"1fr"}}>
      {showParts && <div>
        <h4>Built with</h4>
        {components.length > 20 && <input type="search" className="e-component-find" aria-label="Find a component" placeholder="Find a component…" value={componentQuery} onChange={e => setComponentQuery(e.target.value)}/>}
        <div className="e-menu-grid">{visibleComponents.map(c => <button type="button" key={c.slug} className="c-opt" title={c.name} disabled={!built.includes(c.slug) && !counts.has(c.slug)} aria-pressed={built.includes(c.slug)} onClick={() => toggle(c.slug)}>
          <span className="box">{built.includes(c.slug) && <Check size={11} strokeWidth={3}/>}</span><span className="c-opt-name">{c.name}</span><span className="n">{counts.get(c.slug) || 0}</span>
        </button>)}{!visibleComponents.length && <span>No components match.</span>}</div>
      </div>}
      <div>
        <h4>Length</h4>
        <div className="e-seg">{Object.entries(lengths).map(([k, v]) => <button type="button" key={k} aria-pressed={length === k} onClick={() => setLength(length === k ? '' : k)}>{v.label}</button>)}</div>
        <h4>Company</h4>
        <select className="mk-select" value={company} onChange={e => setCompany(e.target.value)} aria-label="Company">
          <option value="">Any company</option>{companies.map(c => <option key={c} value={c}>{c}</option>)}
        </select>
      </div>
    </div>
    <div className="e-menu-foot">
      <button type="button" className="mk-link" onClick={clear}>Clear filters</button>
      <button type="button" className="mk-btn sm primary" onClick={close}>Show {total} {total === 1 ? 'result' : 'results'}</button>
    </div>
  </div>;
}

export default function HomeE({ films, components, glass = false, homepage = false, componentCount = components.length }) {
  // In the liquid mockup, these surfaces are drawn as liquid glass behind the page.
  const g = glass ? { 'data-glass': '' } : {};
  const byslug = useMemo(() => Object.fromEntries(components.map(c => [c.slug, c])), [components]);
  const companies = useMemo(() => [...new Set<string>(films.map(f => f.company).filter(Boolean))].sort(), [films]);
  const featured = films.find(f => f.id === featuredFilmId) || films[0];
  const [saved, toggle] = useSaved();

  const [query, setQuery] = useState('');
  const [style, setStyle] = useState('');
  const [built, setBuilt] = useState<string[]>([]);
  const [company, setCompany] = useState('');
  const [length, setLength] = useState('');
  const [sort, setSort] = useState('views');
  const [view, setView] = useState('grid');
  const [savedOnly, setSavedOnly] = useState(false);
  const [pages, setPages] = useState(1);
  const cols = useColumns(homepage);
  const sentinel = useRef<HTMLDivElement | null>(null);
  const [menu, setMenu] = useState(false);
  const catalog = useRef<HTMLElement | null>(null), menuRef = useRef<HTMLDivElement | null>(null), searchRef = useRef<HTMLInputElement | null>(null);

  // A new search or filter starts from the first batch, back at the top of the catalog.
  useEffect(() => {
    setPages(1);
    const top = catalog.current?.getBoundingClientRect().top ?? 0;
    if (top < 0) catalog.current?.scrollIntoView({ block: 'start' });
  }, [query, style, built, company, length, savedOnly, sort, view]);
  useEffect(() => {
    if (!menu) return;
    const away = e => { if (!menuRef.current?.contains(e.target)) setMenu(false); };
    const esc = e => { if (e.key === 'Escape') setMenu(false); };
    document.addEventListener('mousedown', away); document.addEventListener('keydown', esc);
    return () => { document.removeEventListener('mousedown', away); document.removeEventListener('keydown', esc); };
  }, [menu]);
  useEffect(() => {
    const key = e => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        document.getElementById('hero-catalog-search')?.focus();
        return;
      }
      if (e.key !== '/' || ['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement?.tagName ?? "")) return;
      e.preventDefault();
      (searchRef.current ?? document.getElementById('hero-catalog-search'))?.focus();
    };
    window.addEventListener('keydown', key);
    return () => window.removeEventListener('keydown', key);
  }, []);

  // Search matches film fields and the names of the components a film is built with.
  const term = query.trim().toLowerCase();
  const listed = searchFilms(films, {query, company, style, sort, builtWith:built}, byslug).filter(f =>
    (!length || lengths[length].test(f.seconds)) &&
    (!savedOnly || saved.has(f.id)));
  const filterCount = built.length + (company ? 1 : 0) + (length ? 1 : 0);
  const anyFilter = filterCount > 0 || style || term || savedOnly;
  // The featured card takes four grid cells, so the films around it still fill whole rows.
  const showFeatured = sort === 'views' && !anyFilter && view === 'grid' && listed.some(f => f.id === featured.id);
  const rest = showFeatured ? listed.filter(f => f.id !== featured.id) : listed;
  // The featured card spans one row on mobile and a 2×2 area on desktop.
  const featuredCells = showFeatured ? (cols <= 2 ? cols : 4) : 0;
  const limit = view === 'grid' ? pages * cols * rowsPerBatch - featuredCells : pages * listBatch;
  const shown = rest.slice(0, limit);
  const shownCount = shown.length + (showFeatured ? 1 : 0);
  const hasMore = limit < rest.length;

  // Render the next batch before its previews enter buffering range.
  // The observer is recreated after each batch, so a tall screen keeps filling until it scrolls.
  useEffect(() => {
    const el = sentinel.current;
    if (!hasMore || !el || !('IntersectionObserver' in window)) return;
    const observer = new IntersectionObserver(([entry]) => { if (entry.isIntersecting) setPages(n => n + 1); },
      { rootMargin: catalogBatchMargin });
    observer.observe(el);
    return () => observer.disconnect();
  }, [hasMore, pages, cols, view, listed.length]);
  const clearMenu = () => { setBuilt([]); setCompany(''); setLength(''); };
  const clearAll = () => { clearMenu(); setStyle(''); setQuery(''); setSavedOnly(false); };
  const toCatalog = () => catalog.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  const pick = slug => setBuilt(b => b.includes(slug) ? b.filter(s => s !== slug) : [...b, slug]);
  const top = [...components].sort((a, b) => b.films - a.films).slice(0, 3);
  const props = { byslug, saved, toggle, built, onPick: pick, homepage, showParts: !homepage };
  // The full placeholder needs about 400px of screen width; narrower phones get the short one instead of a cut-off one.
  const [narrow, setNarrow] = useState(false);
  useEffect(() => {
    const query = matchMedia('(max-width: 399px)');
    const update = () => setNarrow(query.matches);
    update();
    query.addEventListener('change', update);
    return () => query.removeEventListener('change', update);
  }, []);

  function applySearch(filters) {
    setQuery(filters.query);
    setCompany(filters.company);
    setStyle(filters.style);
    setSort(filters.sort);
    setBuilt(filters.builtWith ?? []);
    setLength('');
    setSavedOnly(false);
    setMenu(false);
  }

  return <FilmPreviewGroup className="mk-wrap" revision={(showFeatured ? featured.id : '') + shown.map(f=>f.id).join(',')} view={view}>
    {homepage && <CatalogSearchTool films={films} companies={companies} componentsBySlug={byslug} applyFilters={applySearch}/>}
    <section className="d-hero e-hero film-catalog-hero" data-glass-tiles={glass && homepage ? '' : undefined}>
      <span className="mk-eyebrow catalog-counts"><span>{films.length} launch films</span><span className="dot" aria-hidden="true"/>
        {homepage ? <IntentLink href="/components/">{componentCount} installable components</IntentLink> : <span>{componentCount} installable components</span>}</span>
      <h1>Learn motion from the best launch films.</h1>
      <p>Watch how great products launch, then install the motion behind them.</p>
      <form {...g} className="d-search e-search" onSubmit={e => { e.preventDefault(); toCatalog(); }}>
        <input id="hero-catalog-search" value={query} onChange={e => setQuery(e.target.value)} placeholder={narrow ? 'Search styles, companies' : 'Search styles, companies, components'} aria-label="Search the catalog" aria-keyshortcuts={homepage ? 'Meta+K Control+K /' : 'Meta+K Control+K'}/>
        <button type="submit" data-glass={glass ? 'panel' : undefined} className="mk-btn film-search-action" aria-label="Search the catalog" title="Search the catalog (⌘K to focus)">
          <Search size={17} strokeWidth={1.8} aria-hidden="true"/>
        </button>
      </form>
      <div className="d-suggest">
        <span className="e-try">Try</span>
        {!homepage && top.map(c => <button {...g} type="button" key={c.slug} className="mk-chip" onClick={() => { setBuilt([c.slug]); toCatalog(); }}>{c.name}</button>)}
        {['Figma', 'Notion', 'Linear', 'Google', 'Base44'].filter(c => companies.includes(c)).slice(0, 3).map(c =>
          <button {...g} type="button" key={c} className="mk-chip" onClick={() => { setCompany(c); toCatalog(); }}>{c}</button>)}
      </div>
    </section>

    <section className="e-catalog" id="catalog" ref={catalog} aria-labelledby="catalog-title">
      <div className="e-cat-head">
        <div><h2 id="catalog-title">Catalog <span className="mk-count">{listed.length}</span></h2>
          {!homepage && <p>Click a component to find films with a matching motion style.</p>}</div>
        <div className="e-tools">
          <FilmPreviewToggle className="mk-btn sm ghost"/>
          <button {...g} type="button" className={'mk-btn sm ghost' + (savedOnly ? ' e-on' : '')} aria-pressed={savedOnly} onClick={() => setSavedOnly(!savedOnly)}>
            <Bookmark size={14} fill={savedOnly ? 'currentColor' : 'none'}/>Saved<span className="e-badge">{saved.size}</span></button>
          <div className="e-menu-wrap" ref={menuRef}>
            <button {...g} type="button" className={'mk-btn sm ghost' + (filterCount ? ' e-on' : '')} aria-expanded={menu} onClick={() => setMenu(!menu)}>
              <SlidersHorizontal size={14}/>Filters{filterCount > 0 && <span className="e-badge">{filterCount}</span>}<ChevronDown size={13}/></button>
            {menu && <FilterMenu showParts={!homepage} {...{ components, built, setBuilt, company, setCompany, length, setLength, companies }} listed={listed} close={() => setMenu(false)} clear={clearMenu}/>}
          </div>
          <label {...g} className="e-sort"><ArrowDownWideNarrow size={14}/>
            <select value={sort} onChange={e => setSort(e.target.value)} aria-label="Sort">{Object.entries(sorts).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></label>
          <div {...g} className="mk-pill-tabs" role="group" aria-label="View">
            <button type="button" aria-pressed={view === 'grid'} aria-label="Grid" onClick={() => setView('grid')}><Grid2X2 size={14}/></button>
            <button type="button" aria-pressed={view === 'list'} aria-label="List" onClick={() => setView('list')}><List size={15}/></button>
          </div>
        </div>
      </div>

      <div className="e-browse">
        {!homepage && <div {...g} className="mk-input e-find">
          <label className="e-find-field">
            <Search size={14} aria-hidden="true"/>
            <input id="film-catalog-filter" ref={searchRef} value={query} onChange={e => setQuery(e.target.value)} placeholder="Search the catalog" aria-label="Filter catalog results" aria-keyshortcuts="/"/>
          </label>
          {query ? (
            <button type="button" data-glass={glass ? 'panel' : undefined} className="e-find-key" aria-label="Clear search"
              onClick={() => { setQuery(''); searchRef.current?.focus(); }}><X size={13}/></button>
          ) : (
            <label htmlFor="film-catalog-filter" data-glass={glass ? 'panel' : undefined} className="e-find-key" aria-hidden="true"><kbd>/</kbd></label>
          )}
        </div>}
        <div className="e-styles" role="group" aria-label="Motion style">
          {['', ...motionStyles].map(s => <button {...g} type="button" key={s} className={'mk-chip' + (style === s ? ' on' : '')} aria-pressed={style === s} onClick={() => setStyle(s)}>{s || 'All styles'}</button>)}
        </div>
      </div>

      {anyFilter && <div className="e-active">
        <span>{listed.length} {listed.length === 1 ? 'result' : 'results'}</span>
        {term && <button type="button" className="mk-chip" onClick={() => setQuery('')}>“{query}” <X size={11}/></button>}
        {style && <button type="button" className="mk-chip" onClick={() => setStyle('')}>{style} <X size={11}/></button>}
        {built.map(s => <button type="button" key={s} className="mk-chip" onClick={() => setBuilt(built.filter(b => b !== s))}>Built with {byslug[s].name} <X size={11}/></button>)}
        {company && <button type="button" className="mk-chip" onClick={() => setCompany('')}>{company} <X size={11}/></button>}
        {length && <button type="button" className="mk-chip" onClick={() => setLength('')}>{lengths[length].label} <X size={11}/></button>}
        {savedOnly && <button type="button" className="mk-chip" onClick={() => setSavedOnly(false)}>Saved <X size={11}/></button>}
        <button type="button" className="mk-link" onClick={clearAll}>Clear all</button>
      </div>}

      {listed.length === 0 ? <div className="e-empty">
        <Bookmark size={20}/><h3>{savedOnly && !saved.size ? 'Nothing saved yet' : 'No films match'}</h3>
        <p>{savedOnly && !saved.size ? 'Use the bookmark on any film to keep it here.' : 'Try fewer filters or another search.'}</p>
        <button type="button" className="mk-btn sm ghost" onClick={clearAll}>Clear all</button>
      </div> : view === 'grid'
        ? <div className="mk-grid e-grid">
            {showFeatured && <Featured film={featured} estimated={!homepage} glass={glass} {...props}/>}
            {shown.map(f => <Card key={f.id} film={f} glass={glass} {...props}/>)}
          </div>
        : <Rows films={shown} {...props}/>}

      <div ref={sentinel} className="e-sentinel" aria-hidden="true"/>
      {listed.length > 0 && <div className="e-more" role="status">
        {hasMore
          ? <><span className="e-spin" aria-hidden="true"/><span>Showing {shownCount} of {listed.length}. More load as you scroll.</span>
              <button type="button" className="mk-link" onClick={() => setPages(pages + 1)}>Load now</button></>
          : <><span>You’ve seen all {listed.length} {listed.length === 1 ? 'result' : 'results'}.</span>
              {shownCount > cols * rowsPerBatch && <button type="button" className="mk-link" onClick={() => scrollTo({ top: 0, behavior: 'smooth' })}>Back to top</button>}</>}
      </div>}
    </section>

    <section className="e-next">
      <div><h2>Every film is made of components.</h2><p>Install the motion you just watched with one command.</p></div>
      <Link className="mk-btn primary" href="/components/">Browse components <ArrowRight size={14}/></Link>
    </section>
  </FilmPreviewGroup>;
}
