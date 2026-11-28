"use client";

import "./typewriter.css";
function TypewriterArtwork() {
  return (
    <div className="pv-type">
      <span>Hello, world.</span>
      <i />
    </div>
  );
}

export default function Typewriter() {
  return (
    <div className="betterframes-preview">
      <div className="pv">
        <TypewriterArtwork />
      </div>
    </div>
  );
}
