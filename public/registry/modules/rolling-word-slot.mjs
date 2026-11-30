// <stdin>
import { createElement } from "react";

// components/motion/shared/word-slots.jsx
import { useId } from "react";

// components/motion/shared/film-track.mjs
function track(frame, keys) {
  const end = keys.findIndex(([at]) => at >= frame);
  if (end <= 0) return keys[end === 0 ? 0 : keys.length - 1].slice(1);
  const [a, ...from] = keys[end - 1], [b, ...to] = keys[end];
  return from.map((v, i) => v + (to[i] - v) * (frame - a) / (b - a));
}
function progress(frame, start, end) {
  return Math.min(1, Math.max(0, (frame - start) / (end - start)));
}

// public/component-art/ref-ramp/mark.png
var mark_default = "data:image/png;base64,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";

// components/motion/shared/word-slots.jsx
import { jsx, jsxs } from "react/jsx-runtime";
function lifted(t) {
  return 1 - (1 - t) ** 3;
}
var glyphs = [
  "M-8-5h16v11H-8z M-7-1H7",
  "M-6-6h9v10h-9z M-3-9h9v10",
  "M-6-8h12v15l-3-2-3 2-3-2-3 2z M-3-4h6m-6 3h5",
  "M-7-8H5v7m-7 8h-5V-8m3 4h6m-6 3h4 M0 6l2-4 5-5 3 3-5 5z",
  "m-6 0 4 4 8-9"
];
function RollingSlot({ frame, fps: fps2, prefix = "ramp", words = [], interval = 0.32, startAt = 0, size = 26, markSrc, icons = [], brand = {}, style }) {
  const id = useId(), f = Math.max(0, (frame / fps2 - startAt) * 30), spacing = size * 1.41;
  const cadence = Math.min(Math.max(0.08, interval) * 30, 43 / Math.max(1, words.length - 1));
  const idx = Math.min(Math.max(0, words.length - 1), Math.max(0, (f - 19) / cadence));
  const settled = progress(f, 19 + cadence * (words.length - 1), 29 + cadence * (words.length - 1));
  const whole = Math.floor(idx), rolling = whole + lifted(Math.min(1, (idx - whole) * 1.55));
  const [tileX, side, brandX, wordX] = track(f, [[0, 320, 50, 155, 390], [6, 320, 41, 156, 390], [13, 324, 40, 163, 381], [20, 324, 40, 186, 357], [60, 324, 40, 186, 357], [66, 324, 40, 186, 357]]);
  const selected = Math.round(rolling), icon = icons[selected];
  const mark = markSrc === void 0 && prefix.toLowerCase() === "ramp" ? mark_default : markSrc;
  const nearest = Math.min(glyphs.length - 1, selected % glyphs.length);
  const logoText = prefix.slice(0, Math.max(1, Math.floor(f * 0.68) + 1)), logoW = Math.min(112, prefix.length * 17.5);
  return /* @__PURE__ */ jsxs("svg", { viewBox: "0 0 640 360", style: { display: "block", width: "100%", ...style }, "aria-label": prefix + " " + (words[Math.round(rolling)] || ""), role: "img", children: [
    /* @__PURE__ */ jsxs("defs", { children: [
      /* @__PURE__ */ jsxs("linearGradient", { id: id + "fade", x2: "0", y2: "1", children: [
        /* @__PURE__ */ jsx("stop", { stopColor: "black" }),
        /* @__PURE__ */ jsx("stop", { offset: ".14", stopColor: "#777" }),
        /* @__PURE__ */ jsx("stop", { offset: ".41", stopColor: "white" }),
        /* @__PURE__ */ jsx("stop", { offset: ".61", stopColor: "white" }),
        /* @__PURE__ */ jsx("stop", { offset: ".89", stopColor: "#777" }),
        /* @__PURE__ */ jsx("stop", { offset: "1", stopColor: "black" })
      ] }),
      /* @__PURE__ */ jsx("mask", { id: id + "mask", children: /* @__PURE__ */ jsx("rect", { x: wordX - 2, y: "136", width: "330", height: "88", fill: "url(#" + id + "fade)" }) })
    ] }),
    /* @__PURE__ */ jsx("rect", { width: "640", height: "360", fill: brand.background || "#f3f2ee" }),
    /* @__PURE__ */ jsxs("g", { fill: brand.foreground || "#131311", fontFamily: brand.fontFamily || "Arial", children: [
      /* @__PURE__ */ jsx("text", { x: brandX, y: "194", fontWeight: "600", letterSpacing: "-1.7", fontSize: "37", textLength: logoW * logoText.length / Math.max(1, prefix.length), lengthAdjust: "spacingAndGlyphs", children: logoText }),
      f >= 6 && mark && /* @__PURE__ */ jsx("image", { href: mark, x: brandX + logoW + 5, y: "167", width: "29", height: "28" }),
      /* @__PURE__ */ jsxs("g", { transform: `translate(${tileX} 180)`, children: [
        /* @__PURE__ */ jsx("rect", { x: -side / 2, y: -side / 2, width: side, height: side, fill: brand.accent || "#e5ff31" }),
        [0, 90, 180, 270].map((deg) => /* @__PURE__ */ jsx("path", { transform: `rotate(${deg})`, d: `M${-side / 2 - 4} ${-side / 2 + 9}v-13h13`, fill: "none", stroke: "currentColor", strokeWidth: ".9" }, deg)),
        icon ? /* @__PURE__ */ jsx("image", { href: icon, x: "-12", y: "-12", width: "24", height: "24" }) : /* @__PURE__ */ jsx("path", { d: glyphs[nearest], fill: "none", stroke: "#181914", strokeWidth: "1.45", strokeLinejoin: "round", strokeLinecap: "round" })
      ] }),
      /* @__PURE__ */ jsx("g", { mask: "url(#" + id + "mask)", fontSize: size, letterSpacing: "-1", children: words.map((word, i) => /* @__PURE__ */ jsx("text", { x: wordX, y: 189 + (i - rolling) * spacing, opacity: (i > 0 ? progress(f, 18, 23) : 1) * (i < words.length - 1 ? 1 - settled : 1), children: i === 0 ? word.slice(0, Math.ceil(progress(f, 3, 16) * word.length)) : word }, i)) })
    ] })
  ] });
}

// <stdin>
var defaults = {
  "prefix": "ramp",
  "words": [
    "Cards",
    "Expenses",
    "Receipts",
    "Invoices",
    "Approval"
  ],
  "startAt": 0,
  "interval": 0.32,
  "size": 26,
  "icons": []
};
var fps = 30;
var frames = 88;
function Clip(props) {
  return createElement(RollingSlot, { frame: 0, fps, ...defaults, ...props });
}
export {
  Clip as default,
  defaults,
  fps,
  frames
};
