import Link from 'next/link';
import { getFilms } from '../../lib/catalog';
import { mockups } from '../../lib/mock-components';

const notes = {
  a: 'A featured film broken down on a timeline, then the catalog with component chips on every card.',
  b: 'A dense, keyboard-friendly table with a sticky preview that lists each film’s components.',
  c: 'Components as a first-class filter: pick one and see every film built with it.',
  d: 'Search first, then shelves that pair a live component with the films that use it.',
  e: 'Combined: a search hero, the film of the week broken down, then a browsable catalog with filters and bookmarks.',
};
export default function MockupIndex() {
  const films = getFilms().slice(0, mockups.length);
  return <div className="mk-wrap" style={{ padding: '56px 32px' }}>
    <h1 style={{ fontSize: 40, margin: '0 0 8px' }}>Homepage mockups</h1>
    <p style={{ color: 'var(--muted)', margin: '0 0 40px', fontSize: 16 }}>Five ways to put the launch film catalog and its components on one home page. <Link href="/mockups/compare/" style={{ color: 'var(--ink)', textDecoration: 'underline' }}>Compare them side by side</Link>.</p>
    <div className="mk-grid" style={{ gridTemplateColumns: 'repeat(2, minmax(0, 1fr))' }}>
      {mockups.map((m, i) => <Link key={m.slug} href={`/mockups/${m.slug}/`} className="mk-comp">
        <span className="mk-poster" style={{ borderRadius: 0 }}><img src={films[i].poster} alt=""/></span>
        <div className="mk-comp-foot" style={{ display: 'block' }}><strong>{m.label} — {m.title}</strong><p style={{ color: 'var(--muted)', margin: '4px 0 0' }}>{notes[m.slug]}</p></div>
      </Link>)}
    </div>
  </div>;
}
