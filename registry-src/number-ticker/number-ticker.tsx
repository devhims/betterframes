"use client";

import "./number-ticker.css";
import type { CSSProperties } from "react";

function NumberTickerArtwork() {
  return (
    <div className="pv-ticker">
      {[2, ",", 4, 8, 0].map((d, i) =>
        d === ","
          ? <span key={i}>,</span>
          : (
            <div className="col" key={i} style={{ "--i": i, "--d": d } as CSSProperties}>
              {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => <span key={n}>{n}</span>)}
            </div>
          )
      )}
    </div>
  );
}

export default function NumberTicker() {
  return (
    <div className="betterframes-preview">
      <div className="pv">
        <NumberTickerArtwork />
      </div>
    </div>
  );
}
