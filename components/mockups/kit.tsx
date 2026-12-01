'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { ArrowRight, Bookmark, Menu, Search, UserRound, X } from 'lucide-react';
import { useSaved } from '../review-state';
import InstallCommand from '../install-command';
import {FilmPreviewMedia} from '../film-preview';
import ThemeToggle from '../theme-toggle';
import { componentBySlug, mockups } from '../../lib/mock-components';
import { accountAPI } from '../../lib/account-api';
import { showAuthState } from '../../lib/auth-hint';


export function Mark() {
  return <img className="mk-mark" src="/icon.svg" width={32} height={32} alt=""/>;
}


function AccountAction() {
  const path = usePathname();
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
        const response = await fetch(accountAPI + '/pro/account/status', {
          credentials:'include', cache:'no-store', signal:request.signal,
        });
        if (response.ok) {
          const status = await response.json();
          if (!request.signal.aborted) showAuthState(status.signedIn === true);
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
  // Both controls ship in the static HTML. The head script marks <html data-auth> from the sign-in
  // hint before the first paint, CSS shows one of them, and the status check above confirms it.
  return <>
    <Link className="mk-btn sm primary" data-auth-show="out" href="/login/">Get Pro</Link>
    <Link className="site-account" data-auth-show="in" href="/account/" aria-label="Your account" title="Your account"
      aria-current={path?.startsWith('/account') ? 'page' : undefined}><UserRound size={17} aria-hidden="true"/></Link>
  </>;
}

export function Shell({ children, homepage = false }: {children: React.ReactNode, homepage?: boolean}) {
  const path = usePathname();
  const router = useRouter();
  const componentCatalog = path?.startsWith('/components');
  const catalogPage = path === '/' || /^\/components\/?$/.test(path ?? "");
  const searchHref = componentCatalog ? '/components/#hero-catalog-search' : '/#hero-catalog-search';
  const filmPage = path === '/' || path?.startsWith('/films/');
  useEffect(() => {
    if (!homepage || catalogPage) return;
    function search(event) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        router.push(searchHref);
      }
    }
    window.addEventListener('keydown', search);
    return () => window.removeEventListener('keydown', search);
  }, [homepage, catalogPage, searchHref, router]);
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
    {homepage ? <SiteHeader path={path} filmPage={filmPage} componentCatalog={componentCatalog} searchHref={searchHref}/> :
    <header className="mk-header"><div className="mk-wrap">
      <Link href="/mockups/" className="mk-logo"><Mark/>Better Frames</Link>
      <nav className="mk-nav" aria-label="Main">
        <Link href="/#catalog" aria-current={filmPage ? "page" : undefined}>Catalog</Link>
        <Link href="/components/" aria-current={componentCatalog ? "page" : undefined}>Components</Link>
        <Link href="/docs/" aria-current={path?.startsWith("/docs") ? "page" : undefined}>Docs</Link>
      </nav>
      <div className="mk-actions">
        <Link className="mk-icon-btn" href="/saved/" aria-label="Saved films" title="Saved films" aria-current={path?.startsWith('/saved') ? 'page' : undefined}><Bookmark size={17} aria-hidden="true"/></Link>
        <ThemeToggle/>
        <AccountAction/>
      </div>
    </div></header>}
    <main id="main">{children}</main>
    <footer className="mk-foot"><div className="mk-wrap">
      <span className="mk-logo" style={{fontSize: 13}}><Mark/>Better Frames</span>
      {homepage && <Link href="/admin/pro-access/">Manage Pro access</Link>}
      <span>Film credits and sources appear on each film page.</span>
    </div></footer>
  </div>;
}

// The site header: a flat, full-width bar. Transparent over the hero, it gains a hairline and blur once the page scrolls.
function SiteHeader({path, filmPage, componentCatalog, searchHref}) {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const [saved] = useSaved();
  useEffect(() => {
    const update = () => setScrolled(window.scrollY > 8);
    update();
    window.addEventListener('scroll', update, {passive: true});
    return () => window.removeEventListener('scroll', update);
  }, []);
  // On catalog pages the hero already has a search field, so the bar shows its own only once that one scrolls away.
  const [heroSearch, setHeroSearch] = useState(false);
  useEffect(() => {
    const field = document.getElementById('hero-catalog-search');
    if (!field) return;
    const watch = new IntersectionObserver(([entry]) => setHeroSearch(entry.isIntersecting), {rootMargin: '-56px 0px 0px 0px'});
    watch.observe(field);
    return () => watch.disconnect();
  }, [path]);
  useEffect(() => {
    if (!open) return;
    const close = (event: KeyboardEvent) => { if (event.key === 'Escape') setOpen(false); };
    window.addEventListener('keydown', close);
    return () => window.removeEventListener('keydown', close);
  }, [open]);
  function search(event: React.MouseEvent) {
    const field = document.getElementById('hero-catalog-search');
    if (!field) return;
    event.preventDefault();
    field.scrollIntoView({block: 'center', behavior: 'smooth'});
    field.focus({preventScroll: true});
  }
  const links = [
    {href: '/#catalog', label: 'Catalog', current: filmPage},
    {href: '/components/', label: 'Components', current: componentCatalog},
    {href: '/docs/', label: 'Docs', current: path?.startsWith('/docs')},
  ];
  return <header className={'site-header' + (scrolled || open ? ' scrolled' : '')}>
    <div className="site-bar">
      <Link href="/" className="site-logo"><Mark/>Better Frames</Link>
      <nav className="site-links" aria-label="Main">
        {links.map(l => <Link key={l.href} href={l.href} aria-current={l.current ? 'page' : undefined}>{l.label}</Link>)}
      </nav>
      <div className="site-actions">
        <Link className={'site-search' + (heroSearch ? ' hidden' : '')} aria-hidden={heroSearch || undefined} tabIndex={heroSearch ? -1 : undefined} href={searchHref} onClick={search} aria-keyshortcuts="Meta+K Control+K">
          <Search size={14} aria-hidden="true"/><span>Search films and components</span><kbd>⌘K</kbd>
        </Link>
        <Link className="site-saved" href="/saved/" aria-current={path?.startsWith('/saved') ? 'page' : undefined}>
          <Bookmark size={15} aria-hidden="true"/>Saved
          {saved.size > 0 && <span className="site-count">{saved.size}</span>}
        </Link>
        <AccountAction/>
        <button type="button" className="site-menu" aria-label={open ? 'Close menu' : 'Open menu'} aria-expanded={open} aria-controls="site-sheet" onClick={() => setOpen(!open)}>
          {open ? <X size={18}/> : <Menu size={18}/>}
        </button>
      </div>
    </div>
    {open && <nav id="site-sheet" className="site-sheet" aria-label="Main">
      {links.map(l => <Link key={l.href} href={l.href} aria-current={l.current ? 'page' : undefined} onClick={() => setOpen(false)}>{l.label}</Link>)}
      <Link href="/saved/" onClick={() => setOpen(false)}>Saved{saved.size > 0 && <span className="site-count">{saved.size}</span>}</Link>
    </nav>}
  </header>;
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
    {shown.map(p => <Link key={p.slug} href="/components/" className={'mk-chip' + (active === p.slug ? ' on' : '')}>{byslug[p.slug].name}</Link>)}
    {rest > 0 && <span className="mk-chip">+{rest}</span>}
  </div>;
}

export function FilmCard({ film, byslug, limit = 2, active = "" }) {
  return <article className="mk-film">
    <Link href={`/films/${film.id}/`}><Poster film={film}/></Link>
    <div className="mk-film-meta"><h3>{film.product}</h3><span>{film.company}</span></div>
    <Chips film={film} byslug={byslug} limit={limit} active={active}/>
  </article>;
}


export function MoreLink({ children, href = '/components/' }) {
  return <Link className="mk-link" href={href}>{children}<ArrowRight size={14}/></Link>;
}

