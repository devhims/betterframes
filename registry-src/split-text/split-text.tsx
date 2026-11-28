"use client";

import "./split-text.css";
import type { CSSProperties } from "react";

const letters = (text: string) =>
  [...text].map((c, i) => <span key={i} style={{ "--i": i } as CSSProperties}>{c}</span>);

function SplitTextArtwork() {
  return <div className="pv-word">{letters("Launch")}</div>;
}

export default function SplitText() {
  return (
    <div className="betterframes-preview">
      <div className="pv">
        <SplitTextArtwork />
      </div>
    </div>
  );
}
