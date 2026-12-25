'use client';
// Rendered component previews for the /mockups explorations. They read the media manifest, so they stay
// out of kit.tsx, which every page loads through the site shell.
import * as Primitives from './primitives';
import './primitives.css';
import {catalogMedia} from '../../lib/preview-media.ts';
import {componentBySlug} from '../../lib/mock-components';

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

export function ComponentCard({ component, note = "" }) {
  return <a className="mk-comp" href="/components/">
    <Preview slug={component.slug}/>
    <div className="mk-comp-foot">
      <strong>{component.name}{component.pro && <span className="mk-pro">Pro</span>}</strong>
      <span>{note ?? `In ${component.films} films`}</span>
    </div>
  </a>;
}
