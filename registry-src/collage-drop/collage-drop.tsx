"use client";

import "./collage-drop.css";
import type { CSSProperties } from "react";

function CollageDropArtwork() {
  return (
    <div className="pv-collage">
      {[0, 1, 2].map((i) => <i key={i} style={{ "--i": i } as CSSProperties} />)}
    </div>
  );
}

export default function CollageDrop() {
  return (
    <div className="betterframes-preview">
      <div className="pv">
        <CollageDropArtwork />
      </div>
    </div>
  );
}
