'use client';
import {useEffect, useRef, useState} from 'react';
import Link from 'next/link';
import IntentLink from '../../../components/intent-link';
import {ArrowLeft, Check, Circle, Clock3, Layers2, Search} from 'lucide-react';
import styles from './tracker.module.css';

const tabs = [['all','All films'],['covered','With components'],['pending','Pending'],['working','Working on']];
const api = '/api/film-tracker/';

async function request(options?: RequestInit) {
  const response = await fetch(api,{cache:'no-store', ...options});
  if (!response.headers.get('content-type')?.includes('application/json')) throw Error('Could not reach the shared film tracker.');
  const data = await response.json();
  if (!response.ok) throw Object.assign(Error(data.error),{status:response.status});
  return new Set<string>(data.working);
}

export default function FilmTracker({films}) {
  const [working,setWorking] = useState<Set<string> | null>(null);
  const [selected,setSelected] = useState(new Set());
  const [tab,setTab] = useState('all');
  const [query,setQuery] = useState('');
  const [busy,setBusy] = useState(false);
  const [error,setError] = useState('');
  const [notice,setNotice] = useState('');
  const [intent,setIntent] = useState<boolean | null>(null);
  const key = useRef('');
  const revision = useRef(0);
  const saving = useRef(false);
  const selectAll = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    let active = true;
    async function refresh() {
      if (saving.current || document.hidden) return;
      const version = ++revision.current;
      try {
        const result = await request();
        if (active && version === revision.current) {setWorking(result); setError(previous => previous === 'Shared status unavailable. Reconnecting…' ? '' : previous);}
      } catch {
        if (active && version === revision.current) {setWorking(null); setError('Shared status unavailable. Reconnecting…');}
      }
    }
    refresh();
    const timer = setInterval(refresh,10000);
    window.addEventListener('focus',refresh);
    document.addEventListener('visibilitychange',refresh);
    return () => {
      active=false; clearInterval(timer); window.removeEventListener('focus',refresh);
      document.removeEventListener('visibilitychange',refresh);
    };
  },[]);

  const term = query.trim().toLowerCase();
  const covered = films.filter(f => f.components.length).length;
  const pending = working && films.filter(f => !f.components.length && !working.has(f.id)).length;
  const counts = {all:films.length, covered, pending, working:working && films.filter(f => working.has(f.id)).length};
  const visible = films.filter(f => {
    if (tab === 'covered' && !f.components.length) return false;
    if (tab === 'pending' && (!working || f.components.length || working.has(f.id))) return false;
    if (tab === 'working' && !working?.has(f.id)) return false;
    return [f.title,f.company,f.product,f.id,...f.alternateTitles].some(s => s?.toLowerCase().includes(term));
  });
  const chosen = visible.filter(f => selected.has(f.id));
  const allChecked = visible.length > 0 && chosen.length === visible.length;
  useEffect(() => {
    if (selectAll.current) selectAll.current.indeterminate = chosen.length > 0 && !allChecked;
  },[chosen.length,allChecked]);

  function resetSelection() { setSelected(new Set()); setIntent(null); setNotice(''); }
  function toggle(film) {
    setIntent(null); setNotice('');
    setSelected(previous => {
      const next = new Set(previous);
      if (next.has(film)) next.delete(film); else next.add(film);
      return next;
    });
  }
  async function update(value,editorKey = key.current) {
    if (saving.current || !chosen.length) return;
    if (!editorKey) {setIntent(value); return;}
    saving.current = true; ++revision.current; setBusy(true); setError(''); setNotice('');
    try {
      const result = await request({method:'POST',headers:{Authorization:'Bearer '+editorKey,'Content-Type':'application/json'},
        body:JSON.stringify({ids:chosen.map(f => f.id),working:value})});
      key.current = editorKey;
      setWorking(result); setSelected(new Set()); setIntent(null);
      setNotice('Updated '+chosen.length+(chosen.length === 1 ? ' film.' : ' films.'));
    } catch (e) {
      if (e instanceof Error && "status" in e && e.status === 401) {key.current=''; setIntent(value);}
      setError(e instanceof Error ? e.message : "Could not update the film tracker.");
    } finally {saving.current=false; setBusy(false);}
  }

  return <section className={'wrap '+styles.tracker}>
    <Link className={styles.back} href="/components/"><ArrowLeft size={14}/>Component library</Link>
    <h1>Film tracker</h1>
    <p className={styles.intro}>Track component coverage and choose which films to work on next.</p>
    <div className={styles.toolbar}>
      <div className={styles.tabs} role="group" aria-label="Filter by film status">
        {tabs.map(([id,label]) => <button key={id} disabled={busy} aria-pressed={tab === id}
          onClick={() => {setTab(id); resetSelection();}}>{label} <span>{counts[id] ?? '—'}</span></button>)}
      </div>
      <label className={styles.search}><Search size={15}/><input type="search" value={query} disabled={busy} aria-label="Search films and companies"
        placeholder="Search films or companies" onChange={e => {setQuery(e.target.value); resetSelection();}}/></label>
    </div>
    {chosen.length > 0 && <div className={styles.actions}>
      <strong>{chosen.length} selected</strong>
      <button disabled={busy || !working || chosen.every(f => working.has(f.id))} onClick={() => update(true)}>Mark working on</button>
      <button disabled={busy || !working || chosen.every(f => !working.has(f.id))} onClick={() => update(false)}>Stop working on</button>
      <button disabled={busy} onClick={resetSelection}>Deselect</button>
    </div>}
    {intent !== null && chosen.length > 0 && <form className={styles.actions} onSubmit={e => {
      e.preventDefault(); update(intent,String(new FormData(e.currentTarget).get('key') ?? '').trim());
    }}>
      <label>Tracker editor key <input autoFocus required type="password" name="key" autoComplete="off"/></label>
      <button disabled={busy}>{busy ? 'Saving…' : 'Save changes'}</button>
      <button type="button" disabled={busy} onClick={() => setIntent(null)}>Cancel</button>
    </form>}
    {error && <p className={styles.feedback} role="alert">{error}</p>}
    {notice && <p className={styles.feedback} role="status">{notice}</p>}
    <table className={styles.table}>
      <thead><tr><th><input ref={selectAll} type="checkbox" aria-label="Select all matching films" checked={allChecked} disabled={busy || !visible.length}
        onChange={() => {setIntent(null); setSelected(new Set(allChecked ? [] : visible.map(f => f.id)));}}/></th>
        <th scope="col">Film</th><th scope="col">Components</th><th scope="col">Work status</th></tr></thead>
      <tbody>{visible.map(f => <tr key={f.id}>
        <td><input type="checkbox" aria-label={'Select '+f.title} checked={selected.has(f.id)} disabled={busy} onChange={() => toggle(f.id)}/></td>
        <td><IntentLink className={styles.film} href={f.page}>{f.poster && <img src={f.poster} alt="" loading="lazy" width={64} height={36}/>}
          <span><strong>{f.title}</strong><small>{f.company}</small></span></IntentLink></td>
        <td>{f.components.length ? <details className={styles.credits}><summary>{f.components.length}</summary>
          <ul>{f.components.map(c => <li key={c.href}><IntentLink href={c.href}>{c.name}</IntentLink></li>)}</ul></details> : <span className={styles.zero}>0</span>}</td>
        <td><span className={styles.status}>{!working ? '—' : working.has(f.id) ? <><Clock3 size={13}/>Working on</> :
          f.components.length ? <><Check size={13}/>Has components</> : <><Circle size={11}/>Pending</>}</span></td>
      </tr>)}</tbody>
    </table>
    {!visible.length && <p className={styles.empty}>{!working && ['pending','working'].includes(tab) ? 'Waiting for shared status…' : 'No films match this view.'}</p>}
    <a className={styles.back} href="/registry/reviewed-films.json"><Layers2 size={14}/>Download source study index</a>
  </section>;
}
