import {readFileSync} from 'node:fs';
import path from 'node:path';
import Link from 'next/link';
import {notFound} from 'next/navigation';
import films from '../../../data/reviews/films.json';
import {publishedPreview} from '../../../lib/preview-media.ts';
import TimelineReview from '../timeline-review';
import Report from '../report';
import '../reviews.css';

const timelines = {'retained-components': 'Atlas Editions', 'preset-families': 'Field Notes Press'};
const titles = {...Object.fromEntries(Object.entries(films).map(([id,f]) => [id,f.title])), ...timelines, 'standalone-components':'Standalone component review'};
export const dynamicParams = false;
export function generateStaticParams() { return Object.keys(titles).map(slug => ({slug})); }
export async function generateMetadata({params}: PageProps<'/reviews/[slug]'>) { return {title:titles[(await params).slug]}; }

export default async function Review({params}: PageProps<'/reviews/[slug]'>) {
  const {slug} = await params;
  if (!Object.hasOwn(titles,slug)) notFound();
  const timeline = Object.hasOwn(timelines,slug);
  const data = readFileSync(path.join(process.cwd(),'data/reviews',slug+(timeline ? '.json' : '.html')), 'utf8')
    .replace(/\/(?:component-previews|component-review\/clips)\/[\w-]+\.(?:png|jpg|mp4)/g, publishedPreview);
  return <div className="wrap bf-review">
    <Link href="/reviews/">← Component reviews</Link>
    <h1>{titles[slug]}</h1>
    {timeline ? <TimelineReview key={slug} rows={JSON.parse(data)} presets={slug==='preset-families'}/> :
      <>{films[slug] && <p>Compare the original footage and the component on the same playhead. Expand the measurements to inspect individual frames.</p>}
        {slug==='standalone-components' && <video controls playsInline src="/component-review/standalone-reuse.mp4" aria-label="Standalone component sequence"/>}
        <Report key={slug} html={data}/></>}
  </div>;
}
