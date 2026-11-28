"use client";

import "./mask-wipe.css";
function MaskWipeArtwork() {
  return (
    <div className="pv-wipe">
      Before<b>After</b>
    </div>
  );
}

export default function MaskWipe() {
  return (
    <div className="betterframes-preview">
      <div className="pv">
        <MaskWipeArtwork />
      </div>
    </div>
  );
}
