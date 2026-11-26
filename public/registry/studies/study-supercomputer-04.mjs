// <stdin>
import { createElement } from "react";

// components/motion/studies/campaign-composer.jsx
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

// components/motion/studies/campaign-composer.jsx
import { Fragment, jsx, jsxs } from "react/jsx-runtime";
var camera = [
  [0, 195, 153, 54],
  [5, 190, 153, 52.6],
  [12, 190, 154, 51],
  [20, 189, 154.5, 50.5],
  [30, 188, 154, 52],
  [35, 188, 153, 54],
  [40, 188, 151, 58],
  [45, 188, 147, 66],
  [48, 188, 142, 76],
  [49, 187, 139, 82],
  [50, 187, 134, 92],
  [51, 187, 126, 108],
  [52, 187, 121, 118],
  [55, 186, 114, 131],
  [60, 186, 110, 140],
  [65, 185, 107, 145],
  [75, 180, 105, 150],
  [85, 170, 105, 150],
  [90, 161, 105, 150],
  [96, 138, 105, 150],
  [97, -346, 105, 150],
  [100, -368, 105, 150],
  [110, -391, 105, 150],
  [120, -401, 104, 150],
  [125, -411, 101, 151],
  [130, -429, 94, 153],
  [135, -468, 80, 158],
  [140, -496, 70, 162],
  [150, -513, 62, 164],
  [160, -537, 57, 168],
  [165, -583, 50, 177],
  [170, -659, 38, 192],
  [175, -680, 34, 196],
  [184, -689, 29, 198],
  [190, -689, 24, 198],
  [196, -689, 14, 198]
];
var chars = [[50, 0], [55, 2], [60, 5], [65, 8], [75, 13], [85, 20], [96, 27], [97, 43], [106, 49], [120, 59], [132, 68]];
var arrow = "M0 7V-7m-5.5 5.5L0-7l5.5 5.5";
var chevron = "M-3.5-1.5 0 1.6l3.5-3.1";
function CampaignComposer({ frame, fps: fps2, prompt, brand = {}, model = "Fable 5", quality = "Medium", mode = "Ask", placeholder = "Turn my script into motion graphics", style }) {
  const f = Math.floor(frame * 60 / fps2 + 1e-5), id = useId(), [x, y, h] = track(f, camera), s = h / 142;
  const [amount] = track(f, chars), count = Math.round(prompt.length * amount / 68), typed = prompt.slice(0, count);
  const lastWord = typed.lastIndexOf(" ") + 1, accent = brand.accent || "#dafe16", lit = progress(f, 160, 180);
  const pointer = track(f, [[146, 403, 296], [153, 359, 248], [160, 338, 207], [166, 330, 195], [174, 329, 190], [189, 329, 190], [196, 329, 182]]);
  const ref = (k) => "url(#" + id + k + ")", pitch = 24 * s;
  return /* @__PURE__ */ jsxs("svg", { viewBox: "0 0 640 360", role: "img", "aria-label": "Campaign composer", style: { display: "block", width: "100%", ...style }, fontFamily: "Arial, sans-serif", children: [
    /* @__PURE__ */ jsxs("defs", { children: [
      /* @__PURE__ */ jsx("pattern", { id: id + "dots", width: pitch, height: pitch, x: x - 20 * s, y: y + 10 * s, patternUnits: "userSpaceOnUse", children: /* @__PURE__ */ jsx("circle", { cx: pitch / 2, cy: pitch / 2, r: 1.8 * s, fill: "#737373" }) }),
      /* @__PURE__ */ jsxs("radialGradient", { id: id + "fall", children: [
        /* @__PURE__ */ jsx("stop", { stopColor: "#101010", stopOpacity: ".05" }),
        /* @__PURE__ */ jsx("stop", { offset: "1", stopColor: "#101010" })
      ] }),
      /* @__PURE__ */ jsxs("linearGradient", { id: id + "glint", children: [
        /* @__PURE__ */ jsx("stop", { stopColor: accent, stopOpacity: "0" }),
        /* @__PURE__ */ jsx("stop", { offset: ".65", stopColor: accent, stopOpacity: ".45" }),
        /* @__PURE__ */ jsx("stop", { offset: "1", stopColor: accent, stopOpacity: "0" })
      ] }),
      /* @__PURE__ */ jsxs("radialGradient", { id: id + "button", cx: ".7", cy: ".28", r: ".9", children: [
        /* @__PURE__ */ jsx("stop", { stopColor: "#f5f5d6" }),
        /* @__PURE__ */ jsx("stop", { offset: ".7", stopColor: "#ddeba8" }),
        /* @__PURE__ */ jsx("stop", { offset: "1", stopColor: accent })
      ] }),
      /* @__PURE__ */ jsx("clipPath", { id: id + "panel", children: /* @__PURE__ */ jsx("rect", { width: "761", height: "142", rx: "29" }) })
    ] }),
    /* @__PURE__ */ jsx("rect", { width: "640", height: "360", fill: "#101010" }),
    /* @__PURE__ */ jsx("rect", { width: "640", height: "360", fill: ref("dots") }),
    /* @__PURE__ */ jsx("rect", { width: "640", height: "360", fill: ref("fall") }),
    /* @__PURE__ */ jsxs("g", { transform: `translate(${x} ${y}) scale(${s})`, children: [
      /* @__PURE__ */ jsx("rect", { x: ".5", y: ".5", width: "760", height: "141", rx: "29", fill: f < 49 ? "#282927" : "#393938", stroke: "#ffffff", strokeOpacity: ".12" }),
      f < 50 && /* @__PURE__ */ jsx("g", { clipPath: ref("panel"), children: /* @__PURE__ */ jsx("rect", { x: -190 + 30 * f, width: "238", height: "142", fill: ref("glint"), opacity: 0.55 * Math.sin(Math.PI * (f + 6) / 60) }) }),
      /* @__PURE__ */ jsx("text", { x: "23", y: "40", fontSize: "18.5", fill: f < 50 ? "#aaa" : "#fafafa", children: f < 50 ? placeholder : /* @__PURE__ */ jsxs(Fragment, { children: [
        /* @__PURE__ */ jsx("tspan", { children: typed.slice(0, lastWord) }),
        /* @__PURE__ */ jsx("tspan", { fill: count >= prompt.length ? "#fafafa" : "#e2f296", children: typed.slice(lastWord) }),
        count < prompt.length && /* @__PURE__ */ jsx("tspan", { fill: accent, children: "\u2502" })
      ] }) }),
      /* @__PURE__ */ jsx("circle", { cx: "37.5", cy: "105", r: "21", fill: "#525251" }),
      /* @__PURE__ */ jsx("path", { d: "M30 105h15m-7.5-7.5v15", stroke: "#efefef", strokeWidth: "1.4", strokeLinecap: "round" }),
      /* @__PURE__ */ jsx("g", { transform: "translate(90 105)", stroke: "#fff", strokeLinecap: "round", children: Array.from({ length: 12 }, (_, i) => /* @__PURE__ */ jsx("path", { d: `M0 -2.1v-${i % 3 === 0 ? 6.4 : i % 3 === 1 ? 4.4 : 5.4}`, transform: `rotate(${30 * i + 8})`, strokeWidth: i % 2 ? 1.4 : 2 }, i)) }),
      /* @__PURE__ */ jsxs("text", { x: "108", y: "110.5", fill: "#fafafa", fontSize: "16", children: [
        model,
        /* @__PURE__ */ jsxs("tspan", { fill: "#bdbdba", children: [
          " ",
          quality
        ] })
      ] }),
      /* @__PURE__ */ jsxs("g", { stroke: "#ececea", strokeWidth: "1.1", strokeLinecap: "round", fill: "none", children: [
        /* @__PURE__ */ jsx("path", { d: chevron, transform: "translate(249 105)" }),
        /* @__PURE__ */ jsx("path", { d: chevron, transform: "translate(666 105)" })
      ] }),
      /* @__PURE__ */ jsx("text", { x: "653", y: "111", textAnchor: "end", fontSize: "16", fill: "white", children: mode }),
      /* @__PURE__ */ jsx("circle", { cx: "723", cy: "105", r: "21", fill: accent }),
      /* @__PURE__ */ jsx("circle", { cx: "723", cy: "105", r: "21", fill: ref("button"), opacity: lit }),
      /* @__PURE__ */ jsx("path", { transform: "translate(723 105)", d: arrow, fill: "none", stroke: "#111", strokeWidth: "2.8", strokeLinejoin: "round", strokeLinecap: "round" })
    ] }),
    f >= 146 && /* @__PURE__ */ jsx("path", { transform: `translate(${pointer[0]} ${pointer[1]})`, d: "M0 0v22l5-5 4 10 4-2-4-9h8z", fill: "#090909", stroke: "#fff", strokeWidth: "1.4", opacity: progress(f, 146, 154) })
  ] });
}

// <stdin>
var defaults = {
  "prompt": "Plan and create a full launch campaign for my brand, ready to launch.",
  "model": "Fable 5",
  "quality": "Medium",
  "mode": "Ask",
  "placeholder": "Turn my script into motion graphics",
  "brand": {
    "accent": "#dafe16"
  }
};
var fps = 60;
var frames = 197;
function Clip(props) {
  return createElement(CampaignComposer, { frame: 0, fps, ...defaults, ...props });
}
// Standalone catalog adaptation
// Source exports: Clip as default, defaults, fps, frames
import * as StandaloneReact from 'react';
var StandaloneView = (() => {
  var __defProp = Object.defineProperty;
  var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __hasOwnProp = Object.prototype.hasOwnProperty;
  var __export = (target, all) => {
    for (var name in all)
      __defProp(target, name, { get: all[name], enumerable: true });
  };
  var __copyProps = (to, from, except, desc) => {
    if (from && typeof from === "object" || typeof from === "function") {
      for (let key of __getOwnPropNames(from))
        if (!__hasOwnProp.call(to, key) && key !== except)
          __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
    }
    return to;
  };
  var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

  // <stdin>
  var stdin_exports = {};
  __export(stdin_exports, {
    Prompt: () => Prompt,
    cut: () => cut
  });

  // components/motion/studies/standalone-edit.jsx
  var clamp = (value, lo, hi) => Math.max(lo, Math.min(hi, value));
  var fill = { position: "absolute", inset: 0, display: "grid", alignContent: "center" };
  var stage = { position: "relative", width: "100%", aspectRatio: "16/9", overflow: "hidden" };
  function cut(Source, Finish, props, spec) {
    const { first, last, play, hold, fps } = spec;
    const t = Math.max(0, (props.frame || 0) / (props.fps || fps));
    if (spec.analytics) return /* @__PURE__ */ StandaloneReact.createElement(Finish, { ...props, progress: clamp(t / play, 0, 1) });
    const f = Math.round(first + (last - first) * Math.min(1, t / play));
    const source = /* @__PURE__ */ StandaloneReact.createElement(Source, { ...props, fps, frame: f });
    if (spec.fadeIn && t < 0.18) return /* @__PURE__ */ StandaloneReact.createElement("div", { style: { ...stage, background: "#15171b", ...props.style } }, /* @__PURE__ */ StandaloneReact.createElement("div", { style: { ...fill, opacity: clamp(t / 0.18, 0, 1) } }, source));
    if (!Finish) return source;
    const amount = clamp((t - play) / 0.34, 0, 1);
    const reveal = spec.iris ? { clipPath: "circle(" + amount * 82 + "% at 50% 50%)" } : { opacity: amount };
    return /* @__PURE__ */ StandaloneReact.createElement("div", { style: { ...stage, ...props.style } }, /* @__PURE__ */ StandaloneReact.createElement("div", { style: fill }, source), amount > 0 && /* @__PURE__ */ StandaloneReact.createElement("div", { style: { ...fill, ...reveal } }, /* @__PURE__ */ StandaloneReact.createElement(Finish, { ...props, progress: clamp((t - play) / hold, 0, 1) })));
  }
  function Plate({ children, bg = "#fff", ink = "#171918" }) {
    return /* @__PURE__ */ StandaloneReact.createElement("svg", { viewBox: "0 0 640 360", style: { display: "block", width: "100%", height: "auto" }, role: "img" }, /* @__PURE__ */ StandaloneReact.createElement("rect", { width: "640", height: "360", fill: bg }), /* @__PURE__ */ StandaloneReact.createElement("foreignObject", { width: "640", height: "360" }, /* @__PURE__ */ StandaloneReact.createElement("div", { style: { boxSizing: "border-box", width: "100%", height: "100%", display: "grid", placeItems: "center", color: ink, fontFamily: "Arial, sans-serif" } }, children)));
  }
  var panel = { boxSizing: "border-box", width: 472, maxWidth: "91%", padding: "22px 26px", borderRadius: 12 };
  var eyebrow = { fontSize: 13, fontWeight: 600, margin: 0 };
  function Prompt(p) {
    const dark = p.model != null || p.cinematic?.family === "supercomputer";
    const bg = dark ? "#111210" : p.cinematic?.family === "oneplace" ? "#e7f0f6" : "#f8f8f6";
    return /* @__PURE__ */ StandaloneReact.createElement(Plate, { bg, ink: dark ? "#fafaf8" : "#202422" }, /* @__PURE__ */ StandaloneReact.createElement("div", { style: { ...panel, background: dark ? "#30322f" : "#fff", border: "1px solid " + (dark ? "#484c43" : "#dadfda") } }, /* @__PURE__ */ StandaloneReact.createElement("p", { style: { fontSize: 22, letterSpacing: "-.03em", lineHeight: 1.27, margin: "0 0 18px", overflowWrap: "anywhere" } }, p.prompt), /* @__PURE__ */ StandaloneReact.createElement("div", { style: { ...eyebrow, color: dark ? "#d9ef9e" : "#376d58" } }, "\u2713 \xA0", p.status)));
  }
  return __toCommonJS(stdin_exports);
})();

const edit = {"first":0,"last":195,"play":3.25,"hold":1.45,"fps":60,"board":false,"iris":false,"analytics":false,"fadeIn":false};
const standaloneDefaults = {"prompt":"Plan and create a full launch campaign for my brand, ready to launch.","model":"Fable 5","quality":"Medium","mode":"Ask","placeholder":"Turn my script into motion graphics","brand":{"accent":"#dafe16"},"status":"Campaign request sent"};
const standaloneFrames = 282;
function StandaloneClip(input) {
  const props = {...standaloneDefaults, ...input};
  return StandaloneView.cut(Clip,StandaloneView.Prompt,props,edit);
}
export {StandaloneClip as default, standaloneDefaults as defaults, fps, standaloneFrames as frames};
