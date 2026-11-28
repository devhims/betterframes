"use client";

import "./prompt-box.css";
function PromptBoxArtwork() {
  return (
    <div className="pv-prompt">
      <p>Make a launch film for Halo</p>
      <div>
        <em>30s · 16:9</em>
        <b />
      </div>
    </div>
  );
}

export default function PromptBox() {
  return (
    <div className="betterframes-preview">
      <div className="pv">
        <PromptBoxArtwork />
      </div>
    </div>
  );
}
