'use client';
import type {ComponentEntry} from '../../lib/catalog-types';
import { Suspense, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import {useWebMCP} from 'use-webmcp-tool';
import { ArrowUpRight, ChevronDown, Grid2X2, Link2, List, Pause, Play, Search, SlidersHorizontal, X } from 'lucide-react';
import { sourceLink } from '../../lib/source-link';
import {rankComponents} from '../../lib/component-search.ts';
import {componentSearchUrl, readComponentSearch} from '../../lib/component-search-url.ts';
import {catalogBatchMargin, useCatalogPreviewRanges, usePreviewStatus} from './preview-visibility';
import CatalogPreviewVideo from '../../components/catalog-preview-video';
import ComponentTier from '../../components/component-tier';
import styles from './base44/player.module.css';
import catalog from './catalog.module.css';

const sortedOptions = (values: (string | null | undefined)[]) => [...new Set(values.filter((v): v is string => Boolean(v)))].sort((a,b)=>a.localeCompare(b));
function ModuleFrame({item}) {
  const iframe = useRef<HTMLIFrameElement | null>(null);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    function receive(event) {
      if (event.origin === location.origin && event.source === iframe.current?.contentWindow &&
          event.data?.type === 'module-ready') setReady(true);
    }
    window.addEventListener('message', receive);
    iframe.current?.contentWindow?.postMessage({type:'module-handshake'}, location.origin);
    return () => window.removeEventListener('message', receive);
  }, []);
  return <iframe ref={iframe} title={item.name} tabIndex={-1} aria-hidden="true" style={{opacity:ready ? 1 : 0}}
    src={'/registry/modules/player/#id='+item.id+(item.presets?'&presets=1':'')+'&loop=1'}/>;
}
// A fast scroll can expose dozens of detail routes before someone chooses a card.
function CardLink({href, className, children}: {href: string; className?: string; children: React.ReactNode}) {
  const [intent, setIntent] = useState(false);
  return <Link href={href} className={className} prefetch={intent ? null : false} onMouseEnter={() => setIntent(true)}
    onFocus={() => setIntent(true)}>{children}</Link>;
}
// Grid cards fill the column on phones and are at most about 400 CSS pixels wide elsewhere.
const posterSizes = {grid: '(max-width: 760px) 100vw, 400px', list: '(max-width: 760px) 80px, 150px'};
// The catalog sends the large WebP poster, its width, and a 384 px variant when the source is wider.
function posterSrcSet(item) {
  if (!item.posterWidth) return undefined;
  return (item.posterSmall ? item.posterSmall + ' 384w, ' : '') + item.poster + ' ' + item.posterWidth + 'w';
}
function ComponentCard({item, matched, missing, matchedUseCase = "", previews, paused, view}) {
  const {nearby, inPlaybackRange, loadVideo} = usePreviewStatus(previews, item.id);
  return <li data-glass="" data-glass-card="" className={styles.card}>
    <CardLink href={item.preview}>
      <div className={catalog.cardPreview} data-preview-id={item.id}>
        <img className={styles.poster} loading={nearby ? 'eager' : 'lazy'} fetchPriority={inPlaybackRange ? 'high' : 'auto'}
          src={item.poster} srcSet={posterSrcSet(item)} sizes={item.posterWidth ? posterSizes[view] : undefined} alt=""/>
        {item.clip && loadVideo &&
          <CatalogPreviewVideo key={item.clip} className={styles.poster} src={item.clip} id={item.id} markReady={previews.markReady} markBuffered={previews.markBuffered}
            inPlaybackRange={inPlaybackRange} paused={paused}/>}
        {!item.clip && inPlaybackRange && !paused && <ModuleFrame item={item}/>}
      </div>
      <div className={styles.cardBody}>
        <div className={styles.cardMeta}><span>{item.type}</span><span>{(item.frames / item.fps).toFixed(2)} s</span><ComponentTier tier={item.tier} presets={item.presets}/></div>
        <h3>{item.name}</h3><p>{item.description}</p>
        {matched.length>0 && <div className={styles.matchDetails}>
          <div><strong>{matchedUseCase ? 'Use case' : 'Matches'}</strong> {matchedUseCase || matched.join(', ')}</div>
          {missing.length>0 && <div><strong>Unmatched</strong> {missing.join(', ')}</div>}
        </div>}
      </div>
    </CardLink>
    <div className={styles.credit}>{item.source
      ? <>{item.edition==='Source-themed primitive' ? 'Visual reference' : 'From'} <CardLink href={item.edition && item.source.endSeconds==null && !item.source.reference ? item.source.page : sourceLink(item.source,item.fps)}>{item.source.title} <ArrowUpRight size={13}/></CardLink></>
      : item.origin}</div>
  </li>;
}

// The list view is a table like the film catalog's: a small playing preview, name and type, then
// category, source film, length and tier. Rows carry no glass, so the list reads as one sheet.
function ComponentRow({item, previews, paused}) {
  const {nearby, inPlaybackRange, loadVideo} = usePreviewStatus(previews, item.id);
  const source = item.source;
  return <tr>
    <td><CardLink className="b-film" href={item.preview}>
      <div className={catalog.cardPreview + ' ' + catalog.rowPreview} data-preview-id={item.id}>
        <img className={styles.poster} loading={nearby ? 'eager' : 'lazy'} src={item.posterSmall || item.poster} alt=""/>
        {item.clip && loadVideo &&
          <CatalogPreviewVideo key={item.clip} className={styles.poster} src={item.clip} id={item.id} markReady={previews.markReady} markBuffered={previews.markBuffered}
            inPlaybackRange={inPlaybackRange} paused={paused}/>}
        {!item.clip && inPlaybackRange && !paused && <ModuleFrame item={item}/>}
      </div>
      <span style={{minWidth: 0}}><strong>{item.name}</strong><small>{item.type}</small></span>
    </CardLink></td>
    <td className="style-col">{item.category}</td>
    <td className="style-col">{source
      ? <CardLink className={catalog.rowSource} href={item.edition && source.endSeconds==null && !source.reference ? source.page : sourceLink(source,item.fps)}>{source.title}</CardLink>
      : item.origin}</td>
    <td className="len">{(item.frames / item.fps).toFixed(1)} s</td>
    <td className="len"><ComponentTier tier={item.tier} presets={item.presets}/></td>
  </tr>;
}

// A Next.js link to this page with a new query, such as /components/?tier=pro, changes the URL without
// remounting the catalog or firing popstate. This reports each query the router lands on. It renders
// nothing inside its own Suspense boundary, so the prerendered catalog HTML is unchanged.
function QueryListener({onChange}: {onChange: () => void}) {
  const search = useSearchParams()?.toString();
  useEffect(() => { onChange(); }, [search, onChange]);
  return null;
}

export default function ComponentSearch({ components, filmCount }: {components: ComponentEntry[]; filmCount: number}) {
  const [filters, setFilters] = useState(readComponentSearch);
  const [limit, setLimit] = useState(36);
  const [view, setView] = useState('grid');
  const [menuOpen, setMenuOpen] = useState(false);
  const menu = useRef<HTMLDivElement | null>(null);
  const trigger = useRef<HTMLButtonElement | null>(null);
  const sentinel = useRef<HTMLDivElement | null>(null);
  const heroSearch = useRef<HTMLInputElement | null>(null);
  const results = useRef<HTMLElement | null>(null);

  useEffect(() => {
    function key(event) {
      const shortcut = (event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k';
      if (shortcut || (event.key === '/' && !event.target.closest?.('input, textarea, select, [contenteditable=true]'))) {
        event.preventDefault();
        heroSearch.current?.focus();
      }
    }
    window.addEventListener('keydown', key);
    return () => window.removeEventListener('keydown', key);
  }, []);

  useEffect(() => {
    if (!menuOpen) return;
    function closeOutside(event) {
      if (!menu.current?.contains(event.target)) setMenuOpen(false);
    }
    function escape(event) {
      if (event.key === 'Escape') {
        setMenuOpen(false);
        trigger.current?.focus();
      }
    }
    document.addEventListener('pointerdown', closeOutside);
    document.addEventListener('keydown', escape);
    return () => {
      document.removeEventListener('pointerdown', closeOutside);
      document.removeEventListener('keydown', escape);
    };
  }, [menuOpen]);
  const [shareStatus, setShareStatus] = useState('');
  const {query, category, tier, company} = filters;

  // The query string the filters last came from or were written to. Router updates for that same
  // query, including the catalog's own pushState and replaceState calls, are skipped.
  const shownSearch = useRef<string | null>(null);
  const restoreSearch = useCallback(() => {
    shownSearch.current = window.location.search;
    setFilters(readComponentSearch(window.location.search));
    setLimit(36);
    setShareStatus('');
  }, []);
  const followQuery = useCallback(() => {
    if (window.location.search !== shownSearch.current) restoreSearch();
  }, [restoreSearch]);

  useLayoutEffect(() => {
    restoreSearch();
    window.addEventListener('popstate', restoreSearch);
    return () => window.removeEventListener('popstate', restoreSearch);
  }, [restoreSearch]);

  function applySearch(next, replace = false) {
    const href = componentSearchUrl(window.location.href, next);
    shownSearch.current = new URL(href).search;
    if (href !== window.location.href) {
      if (replace) window.history.replaceState(null, '', href);
      else window.history.pushState(null, '', href);
    }
    setFilters(next);
    setLimit(36);
    setShareStatus('');
    return href;
  }

  function changeFilter(field, value) {
    const next: Record<string,string> = {...filters, [field]: value};
    if (field === 'company' && value && !sources.some(s => s.company === value && s.title === next.film)) next.film = '';
    applySearch(next, field === 'query');
  }

  async function copySearch() {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setShareStatus('Copied');
    } catch {
      setShareStatus('manual');
    }
  }

  const types = sortedOptions(components.map(item => item.type));
  const categories = sortedOptions(components.map(item => item.category));
  const sources=components.flatMap(item=>item.sources);
  const companies=sortedOptions([...sources.map(s=>s.company),...components.map(item=>item.company)]);
  const films=sortedOptions(sources.map(s=>s.title));
  const availableFilms=company ? sortedOptions(sources.filter(s=>s.company===company).map(s=>s.title)) : films;
  const motions=sortedOptions(components.flatMap(item=>item.motion || []));
  const appearances=sortedOptions(components.flatMap(item=>item.appearance));
  const roles=sortedOptions(components.flatMap(item=>item.roles));
  const formats=sortedOptions(components.map(item=>item.format));
  const deck = useRef<HTMLElement | null>(null);
  const matches=useMemo(()=>rankComponents(components,filters),[components,filters]);
  const [previewsPaused, setPreviewsPaused] = useState(false);
  const clips = useMemo(() => new Set(components.filter(item => item.clip).map(item => item.id)), [components]);
  const previews = useCatalogPreviewRanges(deck, matches, limit, view, previewsPaused, clips);
  useEffect(() => {
    if (limit >= matches.length || !sentinel.current || !window.IntersectionObserver) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) setLimit(n => n + 36);
    }, {rootMargin:catalogBatchMargin});
    observer.observe(sentinel.current);
    return () => observer.disconnect();
  }, [matches, limit, view]);

  const properties = {
    query: {type:'string', description:'Describe the action or outcome on screen, for example “show an operation completing”.'},
    ...Object.fromEntries(Object.entries({
      category: categories, type: types, tier: ['free','pro'], film: films, company: companies,
      motion: motions, appearance: appearances, role: roles, format: formats,
    }).map(([key, values]) => [key, {type:'string', enum:values}])),
  };
  useWebMCP({
    name: 'search_components',
    description: 'Find shots by what an editor wants to show, visual style or source. Use query for preferences and separate fields for required filters. Updates the catalog and returns a shareable searchUrl, total and up to 24 results with use cases, fit, credits and previews.',
    inputSchema: {type:'object', properties, additionalProperties:false},
    execute(input = {}) {
      if (!input || typeof input !== 'object' || Array.isArray(input)) throw Error('Pass an object with optional search fields.');
      const next = readComponentSearch();
      for (const [field, value] of Object.entries(input)) {
        if (!Object.hasOwn(properties, field) || typeof value !== 'string' ||
            (properties[field].enum && !properties[field].enum.includes(value))) {
          throw Error('Invalid search field or value: ' + field);
        }
        next[field] = value;
      }
      setMenuOpen(false);
      const searchUrl = applySearch(next);
      const found = rankComponents(components, next);
      const url = path => new URL(path, window.location.origin).href;
      return {
        searchUrl, total:found.length,
        components: found.slice(0,24).map(({item,matched,missing,matchedUseCase}) => ({
          name:item.name, id:item.id, description:item.description, appearance:item.appearance,
          roles:item.roles, useCases:item.useCases, fit:{matched,missing,matchedUseCase}, tier:item.tier,
          film:item.source?.title ?? null, company:item.source?.company ?? item.company ?? null,
          sources:item.sources.map(s=>({film:s.title, company:s.company})), motion:item.motion,
          ...(item.origin && {origin:item.origin}), frames:item.frames, fps:item.fps,
          format:item.format || 'canvas', ...(item.module && {module:url(item.module)}),
          ...(item.clip && {clip:url(item.clip)}), preview:url(item.preview),
          ...(item.presets && {presets:item.presets.map(p=>({id:p.id, name:p.name, tier:p.tier}))}),
          ...(item.assets && {assets:url(item.assets)}),
        })),
      };
    },
  });
  const fields: [string,string,string[]][] = [
    ['company', 'Company or brand', companies], ['film', 'Source film', availableFilms],
    ['appearance', 'Appearance', appearances], ['motion', 'Motion technique', motions],
    ['role', 'Editorial role', roles], ['format', 'Component format', formats],
    ['type', 'Component type', types],
  ];
  const active = Object.entries(filters).filter(([, value]) => value);
  const menuCount = fields.filter(([key]) => filters[key]).length;
  function closeMenu() {
    setMenuOpen(false);
    trigger.current?.focus();
  }

  return <div className={'mk-wrap ' + catalog.library}>
    <Suspense fallback={null}><QueryListener onChange={followQuery}/></Suspense>
    <section className="d-hero e-hero film-catalog-hero" data-glass-tiles="">
      <span className="mk-eyebrow catalog-counts"><span>{components.length} installable components</span><span className="dot" aria-hidden="true"/>
        <Link href="/#catalog">{filmCount} launch films</Link></span>
      <h1>Install the motion from the best launch films.</h1>
      <p>Every shot rebuilt from a real launch film.</p>
      <form data-glass="" className="d-search e-search" onSubmit={event => {
        event.preventDefault();
        results.current?.scrollIntoView({block:'start'});
      }}>
        <input id="hero-catalog-search" ref={heroSearch} aria-label="Search components" type="search" value={query}
          onChange={e=>changeFilter('query',e.target.value)} placeholder="Describe a shot, style or film"/>
        <button type="submit" data-glass="panel" className="mk-btn film-search-action" aria-label="Search components" title="Search components (⌘K to focus)">
          <Search size={17} strokeWidth={1.8} aria-hidden="true"/>
        </button>
      </form>
      <div className="d-suggest">
        <span className="e-try">Try</span>
        {['Typography', '3D & devices', 'Image collage'].map(term => <button type="button" key={term} data-glass="" className="mk-chip"
          onClick={() => { changeFilter('query', term); results.current?.scrollIntoView({behavior: 'smooth', block: 'start'}); }}>{term}</button>)}
      </div>
    </section>
    <section id="catalog" ref={results} className="e-catalog" aria-labelledby="component-catalog-title">
      <div className={"e-cat-head " + catalog.toolbar}>
        <h2 id="component-catalog-title">Library <span aria-live="polite" className="mk-count">{matches.length}</span></h2>
        <div className="e-tools">
          <button type="button" data-glass="" className={'mk-btn sm ghost ' + catalog.motionToggle}
            aria-label={previewsPaused ? 'Play previews' : 'Pause previews'} title={previewsPaused ? 'Play previews' : 'Pause previews'}
            onClick={() => setPreviewsPaused(value => !value)}>
            {previewsPaused ? <Play size={14}/> : <Pause size={14}/>}
          </button>
          <div className="mk-pill-tabs" data-glass="" role="group" aria-label="Subscription tier">
            {['','free','pro'].map(value=><button type="button" key={value} aria-pressed={tier === value}
              onClick={()=>changeFilter('tier',value)}>{value ? value === 'pro' ? 'Pro' : 'Free' : 'All tiers'}</button>)}
          </div>
          <div className={catalog.menuWrap} ref={menu}>
            <button type="button" data-glass="" ref={trigger} className="mk-btn sm ghost" aria-expanded={menuOpen}
              aria-haspopup="dialog" onClick={()=>setMenuOpen(!menuOpen)}>
              <SlidersHorizontal size={14}/>Filters{menuCount > 0 && <span className="e-badge">{menuCount}</span>}<ChevronDown size={13}/>
            </button>
            {menuOpen && <div className="e-menu" role="dialog" aria-label="Component filters">
              <div className={catalog.fieldGrid}>
                {fields.map(([key,label,options])=><label key={key}>{label}
                  <select className="mk-select" value={filters[key]} onChange={e=>changeFilter(key,e.target.value)}>
                    <option value="">All</option>
                    {(filters[key] && !options.includes(filters[key]) ? [filters[key],...options] : options).map(value=>
                      <option key={value} value={value}>{key === 'format' ? value === 'react' ? 'React' : 'Canvas' : value}</option>)}
                  </select>
                </label>)}
              </div>
              <div className="e-menu-foot">
                <button type="button" className="mk-link" onClick={()=>applySearch({...readComponentSearch(),query,category,tier})}>Clear filters</button>
                <button type="button" className="mk-btn sm primary" onClick={closeMenu}>Show {matches.length} {matches.length===1?'component':'components'}</button>
              </div>
            </div>}
          </div>
          <button type="button" data-glass="" className="mk-btn sm ghost" onClick={copySearch}>
            <Link2 size={14}/>{shareStatus === 'Copied' ? 'Link copied' : 'Copy search link'}
          </button>
          <div className="mk-pill-tabs" data-glass="" role="group" aria-label="Component view">
            {['grid','list'].map(value=><button key={value} type="button" aria-label={value === 'grid' ? 'Grid' : 'List'}
              aria-pressed={view === value} onClick={()=>setView(value)}>{value==='grid'?<Grid2X2 size={14}/>:<List size={15}/>}</button>)}
          </div>
        </div>
      </div>
      {shareStatus === 'manual' && <input aria-label="Search link to copy" readOnly value={window.location.href} onFocus={e=>e.target.select()} autoFocus/>}
      <div className={'e-browse ' + catalog.categories}><div className="e-styles" role="group" aria-label="Category">
        {['',...categories].map(value=><button type="button" key={value} data-glass=""
          className={'mk-chip'+(category===value?' on':'')} aria-pressed={category===value}
          onClick={()=>changeFilter('category',value)}>{value || 'All categories'}</button>)}
      </div></div>
      {active.length > 0 && <div className="e-active">{active.map(([key,value])=>
        <button type="button" key={key} className="mk-chip" aria-label={'Remove '+key+' filter: '+value}
          onClick={()=>changeFilter(key,'')}>{value}<X size={12}/></button>)}
        <button type="button" className="mk-link" onClick={()=>applySearch(readComponentSearch())}>Clear all</button>
      </div>}
      {view === 'grid'
        ? <ul ref={deck as React.RefObject<HTMLUListElement | null>} className={styles.deck + ' ' + catalog.deck} data-view={view}>{matches.slice(0,limit).map(result =>
          <ComponentCard key={result.item.id} {...result} previews={previews} paused={previewsPaused} view={view}/>)}</ul>
        : !!matches.length && <table ref={deck as React.RefObject<HTMLTableElement | null>} className={'b-table e-table ' + catalog.rows}>
          <colgroup><col/><col className="style-col" style={{width:'17%'}}/><col className="style-col" style={{width:'24%'}}/><col className={catalog.rowNarrow}/><col className={catalog.rowNarrow}/></colgroup>
          <thead><tr><th>Component</th><th className="style-col">Category</th><th className="style-col">Source</th><th className="len">Length</th><th className="len">Tier</th></tr></thead>
          <tbody>{matches.slice(0,limit).map(({item}) => <ComponentRow key={item.id} item={item} previews={previews} paused={previewsPaused}/>)}</tbody>
        </table>}
      {!!matches.length && <div ref={sentinel} className="e-sentinel"/>}
      {matches.length>limit && <div className="e-more"><button className="mk-link" onClick={()=>setLimit(n=>n+36)}>Show more components</button></div>}
      {!matches.length && <div className="e-empty"><h3>No matching components</h3>
        <button className="mk-link" onClick={()=>applySearch(readComponentSearch())}>Clear all filters</button></div>}
    </section>
    <nav className={catalog.resources} aria-label="Catalog resources">
    <Link className={styles.link} href="/components/reviewed/">Film tracker</Link> · <a className={styles.link} href="/registry/index.json">JSON index for agents ↗</a>
    </nav>
  </div>;
}
