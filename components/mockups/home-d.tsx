'use client';
import { useMemo } from 'react';
import { ArrowRight, Search } from 'lucide-react';
import { FilmCard, MoreLink, Poster } from './kit';
import { ComponentCard } from './kit-preview';

export default function HomeD({ films, components }) {
  const byslug = useMemo(() => Object.fromEntries(components.map(c => [c.slug, c])), [components]);
  const top = [...components].sort((a, b) => b.films - a.films);
  const companies = [...new Set<string>(films.map(f => f.company))].slice(0, 3);
  const used = new Set();
  const shelf = slug => films.filter(f => f.parts.some(p => p.slug === slug) && !used.has(f.id)).slice(0, 3).map(f => (used.add(f.id), f));
  const shelves = top.slice(0, 3).map(c => ({ component: c, films: shelf(c.slug) }));

  return <div className="mk-wrap">
    <section className="d-hero">
      <span className="mk-eyebrow"><span className="dot"/>{films.length} launch films · {components.length} components</span>
      <h1>Learn motion from the best launch films.</h1>
      <p>Watch how great products are launched, then install the motion behind them.</p>
      <button type="button" className="d-search"><Search size={18}/><span>Search films, companies or components</span><kbd>⌘K</kbd></button>
      <div className="d-suggest">
        {top.slice(0, 3).map(c => <a key={c.slug} href="#components" className="mk-chip">{c.name}</a>)}
        {companies.map(name => <a key={name} href="#catalog" className="mk-chip">{name}</a>)}
      </div>
    </section>

    <div className="d-wall" aria-hidden="true">{films.slice(0, 12).map(f => <Poster key={f.id} film={f} eager/>)}</div>

    <div id="components">{shelves.map(({ component, films: row }) => <section className="d-shelf" key={component.slug}>
      <div className="head">
        <h2>Built with {component.name} <small>{component.films} films</small></h2>
        <MoreLink>Install</MoreLink>
      </div>
      <div className="d-row">
        <ComponentCard component={component} note={component.pro ? 'Pro component' : 'Free component'}/>
        {row.map(f => <FilmCard key={f.id} film={f} byslug={byslug} active={component.slug}/>)}
      </div>
    </section>)}</div>

    <section className="d-shelf" id="catalog">
      <div className="head"><h2>The full catalog <small>{films.length} films</small></h2><MoreLink href="#catalog">Browse all</MoreLink></div>
      <div className="mk-grid cols-5">{films.slice(12, 22).map(f => <FilmCard key={f.id} film={f} byslug={byslug} limit={1}/>)}</div>
      <div className="a-more"><a className="mk-btn ghost" href="#catalog">Browse all {films.length} films <ArrowRight size={14}/></a></div>
    </section>
  </div>;
}
