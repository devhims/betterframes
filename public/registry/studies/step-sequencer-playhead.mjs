// ../video-components/step-sequencer-playhead.jsx
import { createElement } from "react";

// ../video-components/src/shared.tsx
import { jsx, jsxs } from "react/jsx-runtime";
var paper = { background: "#eee8dc", foreground: "#252522", surface: "#faf7f0", accent: "#b96846", fontFamily: "Arial, sans-serif" };
var brandOf = (brand) => ({ ...paper, ...brand });
function seconds(frame, fps2 = 30) {
  if (!Number.isFinite(frame) || !Number.isFinite(fps2) || fps2 <= 0) throw new Error("frame must be finite and fps must be positive.");
  return Math.max(0, frame) / fps2;
}
function Stage({ brand, children, label, className, style, transparent = false }) {
  const b = brandOf(brand);
  return /* @__PURE__ */ jsxs("svg", { xmlns: "http://www.w3.org/2000/svg", viewBox: "0 0 960 540", role: "img", "aria-label": label, className, style: { display: "block", width: "100%", height: "auto", aspectRatio: "16 / 9", fontFamily: b.fontFamily, ...style }, children: [
    !transparent && /* @__PURE__ */ jsx("rect", { width: "960", height: "540", fill: b.background }),
    children
  ] });
}
function Text({ x, y, children, size = 24, fill = "#252522", weight = 400, anchor = "start", maxWidth, opacity = 1 }) {
  const estimate = Array.from(String(children)).length * size * 0.55, fit = maxWidth ? Math.min(size, size * maxWidth / Math.max(1, estimate)) : size;
  return /* @__PURE__ */ jsx("text", { x, y, fill, fontSize: fit, fontWeight: weight, textAnchor: anchor, dominantBaseline: "middle", opacity, children });
}

// ../video-components/src/components/SequencerRail.tsx
import { jsx as jsx2, jsxs as jsxs2 } from "react/jsx-runtime";
function SequencerRail({ frame, fps: fps2 = 30, brand, rows = 5, columns = 12, title = "Every sound, on its own beat.", cycle = 3, activeCells, ...rest }) {
  const b = brandOf(brand), t = seconds(frame, fps2), r = Math.max(1, Math.min(8, Math.round(rows))), c = Math.max(1, Math.min(18, Math.round(columns))), phase = t / Math.max(0.1, cycle) % 1, active = Math.floor(phase * c), w = 620 / c;
  return /* @__PURE__ */ jsxs2(Stage, { brand, label: "Sequencer rail", ...rest, children: [
    /* @__PURE__ */ jsxs2("g", { transform: `translate(120 ${activeCells ? 110 : 140}) matrix(1 .12 -.38 .72 0 0)`, children: [
      Array.from({ length: r * c }, (_, i) => {
        const x = i % c * w, y = Math.floor(i / c) * 65, lit = activeCells ? activeCells.includes(i) : i % c === active && (i * 13 + Math.floor(i / c) * 19) % 5 < 2;
        return /* @__PURE__ */ jsxs2("g", { children: [
          /* @__PURE__ */ jsx2("rect", { x: x + 3, y: y + 8, width: w - 6, height: 53, rx: 8, fill: b.foreground, opacity: 0.24 }),
          /* @__PURE__ */ jsx2("rect", { x: x + 3, y, width: w - 6, height: 53, rx: 8, fill: lit ? b.accent : b.surface }),
          activeCells ? /* @__PURE__ */ jsx2(Text, { x: x + w / 2, y: y + 27, anchor: "middle", size: 13, fill: lit ? b.background : b.foreground, children: i }) : i % 5 === 0 && /* @__PURE__ */ jsx2("circle", { cx: x + w / 2, cy: y + 26, r: 3, fill: b.foreground })
        ] }, i);
      }),
      /* @__PURE__ */ jsx2("rect", { x: phase * c * w, y: -9, width: 5, height: r * 65 + 14, fill: b.accent })
    ] }),
    /* @__PURE__ */ jsx2(Text, { x: 480, y: activeCells ? 480 : 465, anchor: "middle", size: 32, fill: b.foreground, maxWidth: 830, children: title })
  ] });
}

// ../video-components/step-sequencer-playhead.jsx
var defaults = {
  "rows": 6,
  "columns": 12,
  "activeCells": [
    5,
    15,
    25,
    35,
    45,
    46,
    48,
    50,
    52,
    55,
    58
  ],
  "title": "every sound",
  "cycle": 3,
  "brand": {
    "background": "#f3f6f7",
    "surface": "#ffffff",
    "foreground": "#171817",
    "accent": "#1083bf",
    "fontFamily": "Arial, sans-serif"
  }
};
var fps = 30;
var frames = 180;
function Clip({ frame = 0, ...props }) {
  return createElement(SequencerRail, { fps, ...defaults, ...props, frame });
}
export {
  Clip as default,
  defaults,
  fps,
  frames
};
