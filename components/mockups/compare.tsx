'use client';
import { useEffect, useRef, useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { mockups } from '../../lib/mock-components';

// Each mockup renders at a real desktop width and is scaled to fit its cell.
const pageWidth = 1440;

function Frame({ mockup, height }) {
  const box = useRef<HTMLDivElement | null>(null);
  const [scale, setScale] = useState(0.4);
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const fit = () => setScale(el.clientWidth / pageWidth);
    fit();
    const observer = new ResizeObserver(fit);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);
  const href = `/mockups/${mockup.slug}/`;
  return <figure className="cmp-cell">
    <figcaption><strong>{mockup.label}</strong><span>{mockup.title}</span>
      <a className="mk-btn sm ghost" href={href} target="_blank" rel="noreferrer">Open <ArrowUpRight size={13}/></a></figcaption>
    <div className="cmp-view" ref={box} style={{ height: height * scale }}>
      <iframe title={mockup.title} src={href} style={{ width: pageWidth, height, transform: `scale(${scale})` }}/>
    </div>
  </figure>;
}

export default function Compare() {
  const [cols, setCols] = useState(2);
  const [height, setHeight] = useState(1500);
  return <div className="cmp">
    <div className="cmp-bar">
      <h1>Compare mockups</h1>
      <p>Each frame is a live 1440px page, scaled to fit. Scroll inside a frame, or open it in its own tab.</p>
      <div className="cmp-tools">
        <div className="mk-pill-tabs" role="group" aria-label="Columns">
          {[1, 2, 4].map(n => <button key={n} type="button" aria-pressed={cols === n} onClick={() => setCols(n)}>{n === 1 ? 'Stacked' : `${n} across`}</button>)}
        </div>
        <div className="mk-pill-tabs" role="group" aria-label="Frame height">
          {([[900, 'First screen'], [1500, 'Tall'], [2600, 'Full']] as const).map(([h, label]) => <button key={h} type="button" aria-pressed={height === h} onClick={() => setHeight(h)}>{label}</button>)}
        </div>
      </div>
    </div>
    <div className="cmp-grid" style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}>
      {mockups.map(m => <Frame key={m.slug} mockup={m} height={height}/>)}
    </div>
  </div>;
}
