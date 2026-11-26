const letters = (text) => [...text].map((c, i) => <span key={i} style={{ '--i': i }}>{c}</span>);

export function SplitText() {
  return <div className="pv-word">{letters('Launch')}</div>;
}

export function BlurIn() {
  return <div className="pv-blur">{['Ship', 'it', 'today'].map((w, i) => <span key={w} style={{ '--i': i }}>{w}</span>)}</div>;
}

export function Typewriter() {
  return <div className="pv-type"><span>Hello, world.</span><i/></div>;
}

export function NumberTicker() {
  return <div className="pv-ticker">
      {[2, ',', 4, 8, 0].map((d, i) => d === ',' ? <span key={i}>,</span> :
        <div className="col" key={i} style={{ '--i': i, '--d': d }}>{[0,1,2,3,4,5,6,7,8,9].map(n => <span key={n}>{n}</span>)}</div>)}
    </div>;
}

export function PromptBox() {
  return <div className="pv-prompt"><p>Make a launch film for Halo</p><div><em>30s · 16:9</em><b/></div></div>;
}

export function CursorClick() {
  return <div className="pv-cursor"><span className="btn">Publish</span><span className="ripple"/>
      <svg viewBox="0 0 24 24"><path d="M5 3l14 8-6 1.5L10 19z" fill="var(--ink)" stroke="var(--paper)" strokeWidth="1.5" strokeLinejoin="round"/></svg></div>;
}

export function CardFan() {
  return <div className="pv-fan"><i/><i/><i/></div>;
}

export function LogoMarquee() {
  const marks = [
    <svg key="a" width="26" height="26" viewBox="0 0 26 26"><circle cx="13" cy="13" r="11" fill="currentColor"/></svg>,
    <svg key="b" width="26" height="26" viewBox="0 0 26 26"><rect x="2" y="2" width="22" height="22" rx="6" fill="currentColor"/></svg>,
    <svg key="c" width="26" height="26" viewBox="0 0 26 26"><path d="M13 2l11 21H2z" fill="currentColor"/></svg>,
    <svg key="d" width="26" height="26" viewBox="0 0 26 26"><path d="M8 3h4l-6 20H2zM16 3h4l-6 20h-4zM24 3h-0l-6 20h-4l6-20z" fill="currentColor"/></svg>,
    <svg key="e" width="26" height="26" viewBox="0 0 26 26"><path d="M2 13a11 11 0 0122 0H2z" fill="currentColor"/></svg>,
  ];
  return <div className="pv-marquee"><div>{[...marks, ...marks].map((m, i) => <span key={i}>{m}</span>)}</div></div>;
}

export function MaskWipe() {
  return <div className="pv-wipe">Before<b>After</b></div>;
}

export function LightSweep() {
  return <div className="pv-sweep"/>;
}

export function CollageDrop() {
  return <div className="pv-collage">{[0, 1, 2].map(i => <i key={i} style={{ '--i': i }}/>)}</div>;
}
