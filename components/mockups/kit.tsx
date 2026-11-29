'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ArrowRight, ArrowUpRight, Bookmark, BookOpen, Clapperboard, Layers2 } from 'lucide-react';
import InstallCommand from '../install-command';
import * as Primitives from './primitives';
import {catalogMedia} from '../../lib/preview-media.ts';
import {FilmPreviewMedia} from '../film-preview';
import ThemeToggle from '../theme-toggle';
import { componentBySlug, mockups } from '../../lib/mock-components';


export function Mark() {
  return <img className="mk-mark" src="/icon.svg" width={32} height={32} alt=""/>;
}

const accountURL = 'https://api.betterframes.dev/pro/account';

function AccountAction({showArrow}: {showArrow:boolean}) {
  const [signedIn, setSignedIn] = useState(false);
  useEffect(() => {
    // The session cookie belongs to the account host on the production site.
    if (!['https://betterframes.dev', 'https://www.betterframes.dev'].includes(location.origin)) return;
    let pending: AbortController | undefined;
    async function refresh() {
      if (document.visibilityState === 'hidden') return;
      pending?.abort();
      const request = new AbortController();
      pending = request;
      try {
        const response = await fetch(accountURL + '/status', {
          credentials:'include', cache:'no-store', signal:request.signal,
        });
        if (response.ok) {
          const status = await response.json();
          if (!request.signal.aborted) setSignedIn(status.signedIn === true);
        }
      } catch { /* Keep the last known state while the service is unavailable. */ }
    }
    void refresh();
    const restore = (event:PageTransitionEvent) => { if (event.persisted) void refresh(); };
    window.addEventListener('pageshow', restore);
    document.addEventListener('visibilitychange', refresh);
    return () => {
      pending?.abort();
      window.removeEventListener('pageshow', restore);
      document.removeEventListener('visibilitychange', refresh);
    };
  }, []);
  return <a className="mk-btn sm primary" href={signedIn ? accountURL : '/components/?tier=pro'}>
    {signedIn ? 'My Account' : 'Get Pro'}{showArrow && <ArrowUpRight size={14} aria-hidden="true"/>}
  </a>;
}

export function Shell({ children, homepage = false }) {
  const path = usePathname();
  const componentCatalog = path?.startsWith('/components');
  const catalogPage = path === '/' || /^\/components(?:\/originals)?\/?$/.test(path ?? "");
  const searchHref = componentCatalog ? '/components/#hero-catalog-search' : '/#hero-catalog-search';
  const filmPage = path === '/' || path?.startsWith('/film/') || path?.startsWith('/studies/');
  useEffect(() => {
    if (!homepage || catalogPage) return;
    function search(event) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        window.location.assign(searchHref);
      }
    }
    window.addEventListener('keydown', search);
    return () => window.removeEventListener('keydown', search);
  }, [homepage, catalogPage, searchHref]);
  // Inside the compare page's frames, hide the switcher and footer.
  const [embedded, setEmbedded] = useState(false);
  useEffect(() => { setEmbedded(window.self !== window.top); }, []);
  return <div className={'mk' + (homepage ? ' mk-live' : '') + (embedded ? ' embedded' : '')}>
    {!homepage && <div className="mk-switch"><div className="mk-wrap">
      <span>Homepage mockups</span>
      <nav aria-label="Mockups">{mockups.map(m =>
        <Link key={m.slug} href={`/mockups/${m.slug}/`} aria-current={path?.startsWith(`/mockups/${m.slug}/`) ? 'page' : undefined}>{m.label}</Link>)}
        <Link href="/mockups/compare/" aria-current={path?.startsWith('/mockups/compare') ? 'page' : undefined}>Compare all</Link>
      </nav>
      <span className="mk-note"><i/>Component tags are placeholders, generated from each film’s style notes</span>
    </div></div>}
    <header className="mk-header"><div className="mk-wrap">
      <Link href={homepage ? "/" : "/mockups/"} className="mk-logo"><Mark/>Better Frames</Link>
      <nav className="mk-nav" aria-label="Main">
        <a href="/#catalog" aria-current={filmPage ? "page" : undefined}>{homepage && <Clapperboard size={15} aria-hidden="true"/>}Catalog</a>
        <a href="/components/" aria-current={componentCatalog ? "page" : undefined}>{homepage && <Layers2 size={15} aria-hidden="true"/>}Components</a>
        <a href="/docs/" aria-current={path?.startsWith("/docs") ? "page" : undefined}>{homepage && <BookOpen size={15} aria-hidden="true"/>}Docs</a>
      </nav>
      <div className="mk-actions">
        <Link className="mk-icon-btn" href="/saved/" aria-label="Saved films" title="Saved films" aria-current={path?.startsWith('/saved') ? 'page' : undefined}><Bookmark size={17} aria-hidden="true"/></Link>
        {!homepage && <ThemeToggle/>}
        <AccountAction showArrow={homepage}/>
      </div>
    </div></header>
    <main id="main">{children}</main>
    <footer className="mk-foot"><div className="mk-wrap">
      <span className="mk-logo" style={{fontSize: 13}}><Mark/>Better Frames</span>
      {homepage && <Link href="/admin/pro-access/">Manage Pro access</Link>}
      <span>Film credits and sources appear on each film page.</span>
    </div></footer>
  </div>;
}

export function Install({ slug }) {
  if (componentBySlug[slug]?.pro) return <InstallCommand id={slug} tier="pro" className="mk-install"/>;
  return <InstallCommand id={slug} className="mk-install"/>;
}

export function Poster({ film, playing = false, eager = false, sizes = "(max-width: 760px) 100vw, (max-width: 1100px) 33vw, 25vw" }) {
  return <span className={'mk-poster' + (playing ? ' playing' : '')}>
    <FilmPreviewMedia film={film} eager={eager} sizes={sizes} featured={playing}/>
    <span className="mk-duration">{film.duration}</span>
  </span>;
}

export function Chips({ film, byslug, limit = 2, active = "" }) {
  const shown = film.parts.slice(0, limit);
  const rest = film.parts.length - shown.length;
  return <div className="mk-chips">
    {shown.map(p => <a key={p.slug} href="/components/" className={'mk-chip' + (active === p.slug ? ' on' : '')}>{byslug[p.slug].name}</a>)}
    {rest > 0 && <span className="mk-chip">+{rest}</span>}
  </div>;
}

export function FilmCard({ film, byslug, limit = 2, active = "" }) {
  return <article className="mk-film">
    <a href={`/film/${film.id}/`}><Poster film={film}/></a>
    <div className="mk-film-meta"><h3>{film.product}</h3><span>{film.company}</span></div>
    <Chips film={film} byslug={byslug} limit={limit} active={active}/>
  </article>;
}

export function ComponentCard({ component, note = "" }) {
  return <a className="mk-comp" href="/components/">
    <Preview slug={component.slug}/>
    <div className="mk-comp-foot">
      <strong>{component.name}{component.pro && <span className="mk-pro">Pro</span>}</strong>
      <span>{note ?? `In ${component.films} films`}</span>
    </div>
  </a>;
}

export function MoreLink({ children, href = '/components/' }) {
  return <a className="mk-link" href={href}>{children}<ArrowRight size={14}/></a>;
}

const primitives: Record<string, React.ComponentType> = Primitives;

export function Preview({ slug, small = false }) {
  const name = slug.split('-').map(word => word[0].toUpperCase() + word.slice(1)).join('');
  const Primitive = primitives[name];
  const clip = catalogMedia['/component-previews/'+slug+'.mp4'];
  const inner = Primitive && !componentBySlug[slug]?.pro ? <Primitive/> : clip
    ? <video className="pv-rendered" aria-label={componentBySlug[slug].name} autoPlay loop muted playsInline poster={catalogMedia['/component-previews/'+slug+'.jpg']?.url} src={clip.url}/>
    : <span>{componentBySlug[slug]?.name}</span>;
  return small ? <div className="pv sm"><div className="pv-stage">{inner}</div></div> : <div className="pv">{inner}</div>;
}
