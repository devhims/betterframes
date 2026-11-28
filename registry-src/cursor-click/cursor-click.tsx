"use client";

import "./cursor-click.css";
function CursorClickArtwork() {
  return (
    <div className="pv-cursor">
      <span className="btn">Publish</span>
      <span className="ripple" />
      <svg viewBox="0 0 24 24">
        <path
          d="M5 3l14 8-6 1.5L10 19z"
          fill="var(--ink)"
          stroke="var(--paper)"
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
      </svg>
    </div>
  );
}

export default function CursorClick() {
  return (
    <div className="betterframes-preview">
      <div className="pv">
        <CursorClickArtwork />
      </div>
    </div>
  );
}
