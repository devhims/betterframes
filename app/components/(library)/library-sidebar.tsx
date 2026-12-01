'use client';

import {useEffect, useLayoutEffect, useRef, useState} from 'react';
import Link from 'next/link';
import {useParams} from 'next/navigation';
import {ChevronDown, Layers2, PanelLeftOpen, Search, X} from 'lucide-react';
import styles from './detail.module.css';

type Entry = {id:string; name:string; category:string; tier:string};

function Directory({entries, slug, close}: {entries:Entry[]; slug:string; close?:() => void}) {
  const activeCategory = entries.find(item => item.id === slug)?.category ?? '';
  const [expanded, setExpanded] = useState(activeCategory);
  const [query, setQuery] = useState('');
  const list = useRef<HTMLElement>(null);
  useLayoutEffect(() => { setExpanded(activeCategory); }, [activeCategory]);
  useLayoutEffect(() => {
    const current = list.current?.querySelector<HTMLAnchorElement>('[aria-current="page"]');
    if (current && current.parentElement && !query) {
      const parent = current.parentElement;
      const row = current.getBoundingClientRect();
      const viewport = parent.getBoundingClientRect();
      if (row.top < viewport.top) parent.scrollTop += row.top - viewport.top;
      else if (row.bottom > viewport.bottom) parent.scrollTop += row.bottom - viewport.bottom;
    }
  }, [slug, expanded, query]);
  const needle = query.trim().toLowerCase();
  const groups = new Map<string,Entry[]>();
  for (const entry of entries) {
    if (needle && ![entry.id, entry.name, entry.category].some(value => value.toLowerCase().includes(needle))) continue;
    if (!groups.has(entry.category)) groups.set(entry.category, []);
    groups.get(entry.category)!.push(entry);
  }
  return <>
    <div className={styles.directoryTitle}><Layers2 size={16}/><Link href="/components/">Component library</Link>
      {close ? <button type="button" aria-label="Close component library" onClick={close}><X size={17}/></button> : <small>{entries.length}</small>}
    </div>
    <label className={styles.search}><Search size={15}/><input aria-label="Find a component" placeholder="Find a component…" type="search" value={query} onChange={e => setQuery(e.target.value)}/></label>
    <nav aria-label="Browse components" className={styles.groups} ref={list}>
      {!groups.size && <p>No matching components.</p>}
      {[...groups].map(([category, items]) => {
        const open = !!needle || category === expanded;
        return <div className={styles.group} key={category}>
          {needle ? <div className={styles.groupLabel}>{category}</div> :
            <button type="button" aria-expanded={open} onClick={() => setExpanded(open ? '' : category)}>
              <ChevronDown size={13}/><span>{category}</span><small>{items.length}</small>
            </button>}
          <div className={styles.groupReveal} data-expanded={open} inert={!open}><div><div className={styles.groupLinks}>{items.map(entry => <Link key={entry.id} href={'/components/' + entry.id + '/'}
            prefetch={false} onClick={close} aria-current={entry.id === slug ? 'page' : undefined}>
            <span className={styles.entryName}>{entry.name}</span>
            {entry.tier === 'pro' && <>{' '}<span className={styles.proBadge}>Pro</span></>}
          </Link>)}</div></div></div>
        </div>;
      })}
    </nav>
  </>;
}

export default function LibrarySidebar({entries}: {entries:Entry[]}) {
  const slug = useParams<{slug:string}>()?.slug ?? '';
  const dialog = useRef<HTMLDialogElement>(null);
  const [hasOpened, setHasOpened] = useState(false);
  useEffect(() => {
    const wide = matchMedia('(min-width: 981px)');
    const closeOnDesktop = () => { if (wide.matches && dialog.current?.open) dialog.current.close(); };
    wide.addEventListener('change', closeOnDesktop);
    return () => wide.removeEventListener('change', closeOnDesktop);
  }, []);
  return <>
    <aside className={styles.sidebar}><Directory entries={entries} slug={slug}/></aside>
    <button type="button" className={styles.openLibrary} aria-haspopup="dialog" onClick={() => {setHasOpened(true); dialog.current?.showModal();}}>
      <PanelLeftOpen size={16}/> Browse components
    </button>
    <dialog className={styles.drawer} ref={dialog} aria-label="Component library"
      onKeyDown={e => {
        if (e.key === 'Escape') { e.preventDefault(); e.currentTarget.close(); }
      }}
      onClick={e => {if (e.target === e.currentTarget) dialog.current?.close();}}>
      {hasOpened && <div><Directory entries={entries} slug={slug} close={() => dialog.current?.close()}/></div>}
    </dialog>
  </>;
}
