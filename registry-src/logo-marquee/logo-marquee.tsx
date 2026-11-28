"use client";

import "./logo-marquee.css";
function LogoMarqueeArtwork() {
  const marks = [
    <svg key="a" width="26" height="26" viewBox="0 0 26 26">
      <circle cx="13" cy="13" r="11" fill="currentColor" />
    </svg>,
    <svg key="b" width="26" height="26" viewBox="0 0 26 26">
      <rect x="2" y="2" width="22" height="22" rx="6" fill="currentColor" />
    </svg>,
    <svg key="c" width="26" height="26" viewBox="0 0 26 26">
      <path d="M13 2l11 21H2z" fill="currentColor" />
    </svg>,
    <svg key="d" width="26" height="26" viewBox="0 0 26 26">
      <path d="M8 3h4l-6 20H2zM16 3h4l-6 20h-4zM24 3h-0l-6 20h-4l6-20z" fill="currentColor" />
    </svg>,
    <svg key="e" width="26" height="26" viewBox="0 0 26 26">
      <path d="M2 13a11 11 0 0122 0H2z" fill="currentColor" />
    </svg>,
  ];
  return (
    <div className="pv-marquee">
      <div>{[...marks, ...marks].map((m, i) => <span key={i}>{m}</span>)}</div>
    </div>
  );
}

export default function LogoMarquee() {
  return (
    <div className="betterframes-preview">
      <div className="pv">
        <LogoMarqueeArtwork />
      </div>
    </div>
  );
}
