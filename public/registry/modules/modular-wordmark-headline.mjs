// <stdin>
import { createElement } from "react";

// components/motion/shared/ramp-word-assembly.jsx
import { useId } from "react";

// public/component-art/ref-ramp/mark.png
var mark_default = "data:image/png;base64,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";

// components/motion/shared/film-track.mjs
function track(frame, keys) {
  const end = keys.findIndex(([at]) => at >= frame);
  if (end <= 0) return keys[end === 0 ? 0 : keys.length - 1].slice(1);
  const [a, ...from] = keys[end - 1], [b, ...to] = keys[end];
  return from.map((v, i) => v + (to[i] - v) * (frame - a) / (b - a));
}

// components/motion/shared/ramp-word-assembly.jsx
import { jsx, jsxs } from "react/jsx-runtime";
var layouts = [
  [0, 320, 172, 66],
  [1, 320, 174, 55],
  [2, 320, 174, 51],
  [8, 320, 176, 45],
  [10, 320, 177, 27],
  [12, 320, 179, 18],
  [15, 320, 180, 16],
  [27, 320, 180, 16],
  [34, 320, 180, 19],
  [35, 278, 180, 20],
  [40, 272, 180, 23],
  [45, 268, 180, 25],
  [50, 265, 180, 26]
];
function RampWords({ frame, fps: fps2, cinematic, brand = {}, style }) {
  const id = useId(), f = frame * 30 / fps2, [cx, cy, w] = track(f, layouts);
  const size = f < 27 ? 19 : track(f, [[27, 19], [34, 21.5], [40, 25.5], [46, 28.5], [50, 29.5]])[0];
  const copy = (s) => cinematic?.content?.[s] ?? s;
  const positions = f < 20 ? [249, 369, 369] : f < 24 ? [283, 369, 369] : f < 31 ? [283, 336, 369] : [cx - size * 2.93, cx - size * 1.57, cx + size * 0.74];
  const [left, crest, middle, right, edge] = track(f, [
    [0, 267, 158, 198, 157, 246],
    [10, 245, 136, 210, 147, 258],
    [20, 216, 127, 219, 141, 257],
    [30, 191, 134, 210, 139, 248],
    [40, 183, 149, 208, 139, 228],
    [50, 186, 187, 206, 143, 215]
  ]);
  return /* @__PURE__ */ jsxs("svg", { viewBox: "0 0 640 360", role: "img", "aria-label": "All In One Platform", style: { display: "block", width: "100%", ...style }, children: [
    /* @__PURE__ */ jsx("defs", { children: /* @__PURE__ */ jsx("filter", { id: id + "blur", x: "-20%", y: "-80%", width: "140%", height: "260%", children: /* @__PURE__ */ jsx("feGaussianBlur", { stdDeviation: "57" }) }) }),
    /* @__PURE__ */ jsx("rect", { width: "640", height: "360", fill: "#f1f0ee" }),
    /* @__PURE__ */ jsx(
      "path",
      {
        d: `M-140 ${left + 40} Q-10 ${left + 12} 60 ${(left + crest) / 2} T160 ${crest} C212 ${crest} 271 ${middle} 331 ${middle} S438 ${right} 494 ${right} S610 ${edge - 25} 700 ${edge} V500 H-140Z`,
        filter: "url(#" + id + "blur)",
        fill: brand.accent || "#e1ff29"
      }
    ),
    /* @__PURE__ */ jsx("image", { href: mark_default, x: cx - w / 2, y: cy - w * 4 / 9, width: w, height: w * 8 / 9 }),
    /* @__PURE__ */ jsxs("g", { fontFamily: brand.fontFamily || "Arial, sans-serif", letterSpacing: -0.04 * size, fontSize: size, fill: "#272624", children: [
      f >= 15 && /* @__PURE__ */ jsx("text", { x: positions[0], y: 180 + size * 0.36, children: copy("All") }),
      f >= 20 && /* @__PURE__ */ jsx("text", { x: positions[1], y: (f < 27 ? 213 : 180) + size * 0.36, children: copy("In") }),
      f >= 27 && /* @__PURE__ */ jsx("text", { x: positions[2], y: 180 + size * 0.36, children: copy("One") }),
      f >= 37 && /* @__PURE__ */ jsx("text", { x: cx + size * 2.88, y: (f < 42 ? 180 + size * 1.65 : 180) + size * 0.36, children: copy("Platform") })
    ] })
  ] });
}

// <stdin>
var defaults = {
  "cinematic": {
    "shot": "All in one",
    "content": {}
  },
  "brand": {
    "accent": "#e1ff29",
    "fontFamily": "Arial, sans-serif"
  }
};
var fps = 30;
var frames = 51;
function Clip(props) {
  return createElement(RampWords, { frame: 0, fps, ...defaults, ...props });
}
export {
  Clip as default,
  defaults,
  fps,
  frames
};
