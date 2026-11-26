import Link from 'next/link';
import films from '../../data/reviews/films.json';
import registry from '../../public/registry/index.json';
import './reviews.css';

export const metadata = {title:'Component reviews'};

export default function Reviews() {
  const findings = ['Peak timing differs','Detail differences','Motion shortfall','Composition differs'];
  const reviewed = registry.components.filter((item): item is typeof item & {motionReview: NonNullable<typeof item.motionReview>} => Boolean(item.motionReview));
  return <div className="wrap bf-review">
    <h1>Component reviews</h1>
    <nav className="review-links" aria-label="Playback tests">
      <Link href="/reviews/retained-components/">Atlas Editions</Link>
      <Link href="/reviews/preset-families/">Field Notes Press</Link>
      <Link href="/reviews/standalone-components/">Standalone components</Link>
    </nav>
    <h2>Compare with the original film</h2>
    <ul className="review-films">{Object.entries(films).sort(([,a],[,b]) => a.title.localeCompare(b.title)).map(([id,film]) =>
      <li key={id}><Link href={'/reviews/'+id+'/'}>{film.title}<small>{film.count} {film.count === 1 ? 'component' : 'components'}</small></Link></li>)}</ul>
    <h2>Review findings</h2>
    {findings.map(status => {
      const matches = reviewed.filter(item => item.motionReview.status === status);
      return <details key={status}><summary>{status} ({matches.length})</summary>
        <ul>{matches.map(item => <li key={item.id}><Link href={item.motionReview.href}>{item.name}</Link></li>)}</ul>
      </details>;
    })}
  </div>;
}
