"use client";

import "./blur-in.css";
import type { CSSProperties } from "react";

function BlurInArtwork() {
  return (
    <div className="pv-blur">
      {["Ship", "it", "today"].map((w, i) => (
        <span key={w} style={{ "--i": i } as CSSProperties}>{w}</span>
      ))}
    </div>
  );
}

export default function BlurIn() {
  return (
    <div className="betterframes-preview">
      <div className="pv">
        <BlurInArtwork />
      </div>
    </div>
  );
}
