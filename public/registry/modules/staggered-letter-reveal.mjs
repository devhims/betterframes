// ../video-components/staggered-letter-reveal.jsx
import { createElement } from "react";

// ../video-components/src/shared.tsx
import { jsx, jsxs } from "react/jsx-runtime";
var paper = { background: "#eee8dc", foreground: "#252522", surface: "#faf7f0", accent: "#b96846", fontFamily: "Arial, sans-serif" };
var brandOf = (brand) => ({ ...paper, ...brand });
var clamp = (value, min = 0, max = 1) => Math.min(max, Math.max(min, value));
function seconds(frame, fps2 = 30) {
  if (!Number.isFinite(frame) || !Number.isFinite(fps2) || fps2 <= 0) throw new Error("frame must be finite and fps must be positive.");
  return Math.max(0, frame) / fps2;
}
var progress = (time, start, end) => end <= start ? Number(time >= end) : clamp((time - start) / (end - start));
function Stage({ brand, children, label, className, style, transparent = false }) {
  const b = brandOf(brand);
  return /* @__PURE__ */ jsxs("svg", { xmlns: "http://www.w3.org/2000/svg", viewBox: "0 0 960 540", role: "img", "aria-label": label, className, style: { display: "block", width: "100%", height: "auto", aspectRatio: "16 / 9", fontFamily: b.fontFamily, ...style }, children: [
    !transparent && /* @__PURE__ */ jsx("rect", { width: "960", height: "540", fill: b.background }),
    children
  ] });
}

// ../video-components/src/components/LetterStagger.tsx
import { jsx as jsx2 } from "react/jsx-runtime";
function LetterStagger(p) {
  const { text, startAt = 0.2, stagger = 0.045, size = 64, lift = 60 } = p, b = brandOf(p.brand), t = seconds(p.frame, p.fps), chars = Array.from(text), fs = Math.min(size, 820 / Math.max(1, chars.length * 0.57)), w = fs * 0.57;
  return /* @__PURE__ */ jsx2(Stage, { ...p, label: text, children: chars.map((c, i) => {
    const a = progress(t, startAt + i * stagger, startAt + i * stagger + 0.42), e = 1 - (1 - a) ** 3;
    return /* @__PURE__ */ jsx2("text", { x: 480 - chars.length * w / 2 + i * w, y: 282 + lift * (1 - e), fontSize: fs, fill: b.foreground, opacity: a, children: c === " " ? "\xA0" : c }, i);
  }) });
}

// ../video-components/staggered-letter-reveal.jsx
var defaults = {
  "text": "Shipper",
  "startAt": 0,
  "stagger": 0.041666666666666664,
  "size": 56,
  "lift": 3,
  "brand": {
    "background": "#fbfbf8",
    "surface": "#ffffff",
    "foreground": "#171817",
    "accent": "#65a185",
    "fontFamily": "Georgia, serif"
  }
};
var fps = 30;
var frames = 150;
function Clip({ frame = 0, ...props }) {
  return createElement(LetterStagger, { fps, ...defaults, ...props, frame });
}
export {
  Clip as default,
  defaults,
  fps,
  frames
};
