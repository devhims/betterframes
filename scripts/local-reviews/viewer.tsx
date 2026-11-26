import {createRoot} from 'react-dom/client';
import Report from './report';
import TimelineReview from './timeline-review';
import './reviews.css';

type Film = {title:string; count:number};
type Finding = {id:string; name:string; motionReview?:{href:string; status:string}};
const timelines = {'retained-components':'Atlas Editions', 'preset-families':'Field Notes Press'};
const standalone = 'standalone-components';

async function load(path: string) {
  const response = await fetch('/data/' + path);
  if (!response.ok) throw new Error('Could not load local review file: ' + path);
  return response;
}

async function reviewPage() {
  const films: Record<string, Film> = await (await load('films.json')).json();
  const slug = location.pathname.split('/')[2];
  if (!slug) {
    const response = await fetch('/data/findings.json');
    const findings: Finding[] = response.ok ? await response.json() : [];
    const statuses = [...new Set(findings.flatMap(row => row.motionReview ? [row.motionReview.status] : []))];
    return <><h1>Component reviews</h1>
      <nav className="review-links">{Object.entries({...timelines, [standalone]:'Standalone components'}).map(([id,title]) =>
        <a key={id} href={'/reviews/'+id+'/'}>{title}</a>)}</nav>
      <h2>Compare with the original film</h2>
      <ul className="review-films">{Object.entries(films).sort(([,a],[,b]) => a.title.localeCompare(b.title)).map(([id,film]) =>
        <li key={id}><a href={'/reviews/'+id+'/'}>{film.title}<small>{film.count} {film.count === 1 ? 'component' : 'components'}</small></a></li>)}</ul>
      {statuses.length > 0 && <h2>Review findings</h2>}
      {statuses.map(status => {
        const rows = findings.filter(row => row.motionReview?.status === status);
        return <details key={status}><summary>{status} ({rows.length})</summary><ul>{rows.map(row =>
          <li key={row.id}><a href={row.motionReview!.href}>{row.name}</a></li>)}</ul></details>;
      })}</>;
  }
  const isTimeline = Object.hasOwn(timelines, slug);
  const title = isTimeline ? timelines[slug] : slug === standalone ? 'Standalone component review' : films[slug]?.title;
  if (!title) throw new Error('Unknown film review.');
  document.title = title + ' · Better Frames';
  const data = await load(slug + (isTimeline ? '.json' : '.html'));
  return <><a href="/reviews/">← Component reviews</a><h1>{title}</h1>
    {isTimeline ? <TimelineReview rows={await data.json()} presets={slug === 'preset-families'}/> : <>
      {films[slug] && <p>Compare the original footage and the component on the same playhead. Expand the measurements to inspect individual frames.</p>}
      {slug === standalone && <video controls playsInline src="/component-review/standalone-reuse.mp4" aria-label="Standalone component sequence"/>}
      <Report html={await data.text()}/></>}</>;
}
const root = createRoot(document.getElementById('review')!);
reviewPage().then(page => root.render(page)).catch(error => root.render(<p role="alert">{error.message}</p>));
