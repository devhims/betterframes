// <stdin>
import { createElement } from "react";

// components/motion/studies/word-slots.jsx
import { useId } from "react";

// components/motion/studies/film-track.mjs
function track(frame, keys) {
  const end = keys.findIndex(([at]) => at >= frame);
  if (end <= 0) return keys[end === 0 ? 0 : keys.length - 1].slice(1);
  const [a, ...from] = keys[end - 1], [b, ...to] = keys[end];
  return from.map((v, i) => v + (to[i] - v) * (frame - a) / (b - a));
}
function progress(frame, start, end) {
  return Math.min(1, Math.max(0, (frame - start) / (end - start)));
}

// components/motion/studies/word-slots.jsx
import { jsx, jsxs } from "react/jsx-runtime";
var emojiPairs = [["\u{1F4DD}", "\u270D\uFE0F"], ["\u{1F3A8}", "\u2728"], ["\u{1F9E9}", "\u{1F9E0}"]];
function lifted(t) {
  return 1 - (1 - t) ** 3;
}
function ChangingWords({ frame, fps: fps2, words = [], interval = 0.8, prefix = "", decorations = emojiPairs, brand = {}, style }) {
  const id = useId(), rate = Math.max(1, Math.min(interval * 30, 65 / Math.max(1, words.length - 1)));
  const finalAt = words.length > 1 ? 26 + (words.length - 2) * rate : 5;
  const f = Math.min(finalAt + 26, Math.max(0, frame * 30 / fps2));
  const cycle = Math.min(Math.max(0, words.length - 1), Math.max(0, 1 + Math.floor((f - 26) / rate)));
  const start = cycle === 0 ? 5 : 26 + (cycle - 1) * rate;
  const local = f - start, word = (prefix ? prefix + " " : "") + (words[cycle] ?? "");
  const [cx, cy, w, h, angle] = track(f, [
    [0, 320, 195, 250, 55, 0],
    [2, 320, 185, 270, 62, 0],
    [4, 321, 177, 279, 66, 0],
    [6, 320, 178, 283, 66, 0],
    [20, 319, 178, 294, 68, 0],
    [26, 319, 169, 301, 70, 0],
    [28, 319, 187, 303, 70, 0],
    [38, 319, 175, 314, 72, 0],
    [49, 319, 180, 321, 73, 0],
    [50, 319, 160, 324, 72, 0],
    [52, 319, 189, 325, 73, 0],
    [61, 319, 184, 328, 74, 0],
    [70, 319, 183, 330, 75, 0],
    [75, 319, 183, 330, 75, 0]
  ]);
  const ink = brand.foreground || "#090a0c", accent = brand.accent || "#46ace4", base = brand.background || "#d7edfc";
  const pair = decorations[cycle % Math.max(1, decorations.length)] || [], rise = lifted(progress(local, 4, 10)), fade = 1 - progress(local, 17, 23);
  return /* @__PURE__ */ jsxs("svg", { viewBox: "0 0 640 360", style: { display: "block", width: "100%", ...style }, role: "img", "aria-label": word, children: [
    /* @__PURE__ */ jsxs("defs", { children: [
      /* @__PURE__ */ jsxs("linearGradient", { id: id + "bg", x1: "0", y1: "1", x2: "1", y2: "0", children: [
        /* @__PURE__ */ jsx("stop", { stopColor: "#b4daf6" }),
        /* @__PURE__ */ jsx("stop", { offset: ".46", stopColor: base }),
        /* @__PURE__ */ jsx("stop", { offset: ".7", stopColor: "#f4fbff" }),
        /* @__PURE__ */ jsx("stop", { offset: "1", stopColor: "#c3e4fb" })
      ] }),
      /* @__PURE__ */ jsxs("linearGradient", { id: id + "key", x2: ".25", y2: "1", children: [
        /* @__PURE__ */ jsx("stop", { stopColor: "#fff" }),
        /* @__PURE__ */ jsx("stop", { offset: ".2", stopColor: "#f5f5f4" }),
        /* @__PURE__ */ jsx("stop", { offset: ".8", stopColor: "#eee" }),
        /* @__PURE__ */ jsx("stop", { offset: "1", stopColor: "#fafaf9" })
      ] }),
      /* @__PURE__ */ jsx("filter", { id: id + "shadow", x: "-.25", y: "-.5", width: "1.5", height: "2.2", children: /* @__PURE__ */ jsx("feDropShadow", { dx: "4", dy: "11", stdDeviation: "8", floodColor: "#324453", floodOpacity: ".32" }) })
    ] }),
    /* @__PURE__ */ jsx("rect", { width: "640", height: "360", fill: "url(#" + id + "bg)" }),
    /* @__PURE__ */ jsxs("g", { transform: `translate(${cx} ${cy}) rotate(${angle})`, children: [
      Array.from({ length: Math.min(cycle, 2) }, (_, j) => {
        const depth = Math.min(cycle, 2) - j, landing = lifted(progress(local, 0, 8)), y = depth * (10 + 3 * landing);
        return /* @__PURE__ */ jsxs("g", { transform: `translate(0 ${y}) rotate(${depth % 2 ? -2 : 3}) scale(${0.94 - depth * 0.018})`, filter: "url(#" + id + "shadow)", children: [
          /* @__PURE__ */ jsx("rect", { x: -w / 2, y: -h / 2, width: w, height: h, rx: h * 0.43, fill: "#e6e6e4", stroke: "white", strokeWidth: "2" }),
          /* @__PURE__ */ jsx("text", { textAnchor: "middle", y: "12", fontSize: "35", fontFamily: "Arial", fontWeight: "600", children: words[cycle - depth] })
        ] }, j);
      }),
      /* @__PURE__ */ jsx("rect", { x: -w / 2, y: -h / 2, width: w, height: h, rx: h * 0.43, fill: "url(#" + id + "key)", stroke: "#fff", strokeWidth: "3", filter: "url(#" + id + "shadow)" }),
      /* @__PURE__ */ jsx("foreignObject", { x: -w / 2 + 6, y: -h / 2 + 2, width: w - 12, height: h - 4, children: /* @__PURE__ */ jsx("div", { style: { height: "100%", display: "flex", alignItems: "center", justifyContent: "center", overflow: "hidden", whiteSpace: "pre", fontFamily: brand.fontFamily || "Arial", fontWeight: 550, fontSize: Math.min(38, (w - 20) / Math.max(1, word.length) * 1.55), letterSpacing: "-.8px" }, children: Array.from(word).map((ch, i) => {
        const delay = i * Math.min(1.12, 12 / Math.max(1, word.length - 1)), p = progress(local, delay, delay + 7);
        return /* @__PURE__ */ jsx("span", { style: { display: "inline-block", transform: `translateY(${(1 - lifted(p)) * 32}px) rotate(${(1 - p) * 24}deg)`, opacity: p, color: p < 0.96 ? accent : ink }, children: ch }, i);
      }) }) })
    ] }),
    pair.map((glyph, i) => {
      const positions = cycle === 1 ? [[131, 131], [509, 247]] : cycle === 0 ? [[97, 221], [484, 125]] : [[127, 125], [496, 115]];
      const [x, y] = positions[i % 2];
      return /* @__PURE__ */ jsx("text", { x: x + (i ? 8 : -8) * (1 - rise), y: y + 7 * (1 - rise), textAnchor: "middle", fontSize: "32", opacity: rise * fade, children: glyph }, i);
    })
  ] });
}

// <stdin>
var defaults = {
  "prefix": "",
  "words": [
    "Write",
    "Create",
    "Solve"
  ],
  "interval": 0.8,
  "decorations": [
    [
      "\u{1F4DD}",
      "\u270D\uFE0F"
    ],
    [
      "\u{1F3A8}",
      "\u2728"
    ],
    [
      "\u{1F9E9}",
      "\u{1F9E0}"
    ]
  ]
};
var fps = 30;
var frames = 105;
function Clip(props) {
  return createElement(ChangingWords, { frame: 0, fps, ...defaults, ...props });
}
export {
  Clip as default,
  defaults,
  fps,
  frames
};
