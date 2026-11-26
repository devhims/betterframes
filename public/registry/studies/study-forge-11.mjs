// <stdin>
import { createElement } from "react";

// components/motion/studies/forge-send.jsx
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

// components/motion/studies/forge-send.jsx
import { jsx, jsxs } from "react/jsx-runtime";
var button = [
  [0, 429, 199, 24.5],
  [0.99, 429, 199, 24.5],
  [1, 364, 181.5, 36.5],
  [4, 353, 181.5, 36.5],
  [9, 345, 181.5, 36.5],
  [18, 337, 181.5, 36.5],
  [27, 331, 181.5, 36.5],
  [37, 327, 181.5, 36.5],
  [40, 326, 181.5, 35],
  [45, 324.5, 181.5, 27.5],
  [51, 323.5, 181.5, 21.5],
  [54, 323, 181.5, 22],
  [60, 321.5, 181.5, 30.5],
  [64, 321, 181.5, 46],
  [66, 321, 181.5, 58.5],
  [68, 320.5, 181.5, 78.5],
  [69, 320.5, 181.5, 94],
  [70, 320.5, 181.5, 115],
  [71, 320.5, 181.5, 143],
  [72, 320.5, 181.5, 175]
];
var pointer = [
  [2, 584, 348],
  [4, 525, 320],
  [8, 452, 282],
  [12, 408, 253],
  [18, 369, 222],
  [24, 345, 200],
  [30, 332, 184],
  [39, 324, 173],
  [48, 323, 174],
  [53, 324, 176]
];
function ForgeSend({ frame, fps: fps2, brand = {}, prompt = "Now add a checkout flow and a page for custom orders.", style }) {
  const f = frame * 60 / fps2, id = useId(), [x, y, r] = track(f, button), [mx, my] = track(f, pointer);
  const scale = f < 1 ? 0.68 : 1, fade = 1 - progress(f, 42, 52), ink = "#727175";
  const url = (name) => "url(#" + id + name + ")";
  return /* @__PURE__ */ jsxs("svg", { viewBox: "0 0 640 360", role: "img", "aria-label": "Send custom order request", style: { display: "block", width: "100%", ...style }, children: [
    /* @__PURE__ */ jsxs("defs", { children: [
      /* @__PURE__ */ jsxs("linearGradient", { id: id + "sky", x1: ".45", y1: "0", x2: ".48", y2: "1", children: [
        /* @__PURE__ */ jsx("stop", { stopColor: "#eff4f6" }),
        /* @__PURE__ */ jsx("stop", { offset: ".18", stopColor: "#a5dbfa" }),
        /* @__PURE__ */ jsx("stop", { offset: ".52", stopColor: "#689ddd" }),
        /* @__PURE__ */ jsx("stop", { offset: ".88", stopColor: "#b4c5dc" }),
        /* @__PURE__ */ jsx("stop", { offset: "1", stopColor: "#dedbd7" })
      ] }),
      /* @__PURE__ */ jsx("filter", { id: id + "soft", x: "-.3", y: "-.6", width: "1.6", height: "2.2", children: /* @__PURE__ */ jsx("feGaussianBlur", { stdDeviation: "19" }) }),
      /* @__PURE__ */ jsx("clipPath", { id: id + "iris", children: /* @__PURE__ */ jsx("circle", { cx: x, cy: y, r }) }),
      /* @__PURE__ */ jsxs("linearGradient", { id: id + "irisColor", x1: ".1", y1: ".4", x2: "1", y2: ".6", children: [
        /* @__PURE__ */ jsx("stop", { stopColor: "#60acf2" }),
        /* @__PURE__ */ jsx("stop", { offset: ".6", stopColor: "#77baef" }),
        /* @__PURE__ */ jsx("stop", { offset: "1", stopColor: "#b4d8df" })
      ] }),
      /* @__PURE__ */ jsx("filter", { id: id + "silk", children: /* @__PURE__ */ jsx("feGaussianBlur", { stdDeviation: "2.5" }) })
    ] }),
    /* @__PURE__ */ jsx("rect", { width: "640", height: "360", fill: url("sky") }),
    /* @__PURE__ */ jsxs("g", { filter: url("soft"), transform: `translate(${(x - 320) * 0.46})`, children: [
      /* @__PURE__ */ jsx("path", { d: "M-80 236Q80 180 163 244T320 259Q396 218 446 178T674 81", stroke: "#237ce0", strokeWidth: "60", fill: "none" }),
      /* @__PURE__ */ jsx("path", { d: "M375 -20Q407 70 443 32T672 3", stroke: "#e9fcff", strokeWidth: "49", fill: "none" })
    ] }),
    /* @__PURE__ */ jsxs("g", { transform: `translate(${x} ${y}) scale(${scale})`, children: [
      /* @__PURE__ */ jsx("rect", { x: "-1100", y: "-275", width: "1163", height: "343", rx: "52", fill: "#fbfbfb", stroke: "#dedde0", strokeWidth: "2" }),
      /* @__PURE__ */ jsxs("text", { x: "-135", y: "-184", textAnchor: "end", fontSize: "36", fontFamily: "Arial", fill: "#141414", children: [
        prompt,
        "\u2502"
      ] }),
      /* @__PURE__ */ jsx("g", { transform: "translate(-303 0)", fill: "none", stroke: ink, strokeWidth: "3.8", strokeLinecap: "round", children: /* @__PURE__ */ jsx("path", { d: "M-7 16c0-7-7-9-7-18a14 14 0 0 1 28 0c0 8-7 12-7 18z M-6 22H6 M3-10q6 1 7 7" }) }),
      /* @__PURE__ */ jsx("text", { x: "-270", y: "12", fontFamily: "Arial", fontSize: "32", fill: ink, children: "Plan" }),
      /* @__PURE__ */ jsxs("g", { transform: "translate(-117 0)", fill: "none", stroke: ink, strokeWidth: "3.6", strokeLinecap: "round", children: [
        /* @__PURE__ */ jsx("rect", { x: "-6", y: "-16", width: "12", height: "23", rx: "6" }),
        /* @__PURE__ */ jsx("path", { d: "M-12 1a12 12 0 0 0 24 0 M0 14v5" })
      ] })
    ] }),
    /* @__PURE__ */ jsx("circle", { cx: x, cy: y, r, fill: brand.accent || "#42aaf2" }),
    /* @__PURE__ */ jsxs("g", { opacity: progress(f, 62, 72), clipPath: url("iris"), children: [
      /* @__PURE__ */ jsx("rect", { x: x - r, y: y - r, width: 2 * r, height: 2 * r, fill: url("irisColor") }),
      /* @__PURE__ */ jsx("g", { transform: `translate(${x} ${y}) scale(${r / 175})`, fill: "none", stroke: "#d8dfaa", filter: url("silk"), children: [0, 1, 2].map((i) => /* @__PURE__ */ jsx("path", { transform: `translate(${i * 13} ${-i * 12})`, opacity: 0.54 - i * 0.08, strokeWidth: 7 + i * 2, d: "M-118-197Q-94-150-79-90T-16-139Q17-244 42-145T128-4Q184 26 186-22 M-190 65Q-113 162-44 139T71 112Q138 100 194 127" }, i)) })
    ] }),
    /* @__PURE__ */ jsx("path", { transform: `translate(${x} ${y}) scale(${r / 36.5})`, d: "M0 15v-30m-13 13L0-15 13-2", fill: "none", stroke: "white", strokeWidth: "2.8", strokeLinecap: "round", strokeLinejoin: "round", opacity: 1 - progress(f, 40, 54) }),
    f >= 2 && fade > 0 && /* @__PURE__ */ jsx("path", { d: "M0 0v65l14-15 12 28 12-6-13-27h22z", transform: `translate(${mx} ${my}) scale(${1 - 0.19 * progress(f, 36, 46)})`, fill: "#080808", stroke: "white", strokeWidth: "4", opacity: fade })
  ] });
}

// <stdin>
var defaults = {
  "prompt": "Now add a checkout flow and a page for custom orders.",
  "brand": {
    "accent": "#41aaf3"
  }
};
var fps = 60;
var frames = 73;
function Clip(props) {
  return createElement(ForgeSend, { frame: 0, fps, ...defaults, ...props });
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
    Destination: () => Destination,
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
  var photoStyle = { width: "100%", height: "100%", objectFit: "cover", display: "block" };
  function imageLayer(src, alt) {
    return /* @__PURE__ */ StandaloneReact.createElement("img", { src, alt, style: photoStyle });
  }
  function Plate({ children, bg = "#fff", ink = "#171918" }) {
    return /* @__PURE__ */ StandaloneReact.createElement("svg", { viewBox: "0 0 640 360", style: { display: "block", width: "100%", height: "auto" }, role: "img" }, /* @__PURE__ */ StandaloneReact.createElement("rect", { width: "640", height: "360", fill: bg }), /* @__PURE__ */ StandaloneReact.createElement("foreignObject", { width: "640", height: "360" }, /* @__PURE__ */ StandaloneReact.createElement("div", { style: { boxSizing: "border-box", width: "100%", height: "100%", display: "grid", placeItems: "center", color: ink, fontFamily: "Arial, sans-serif" } }, children)));
  }
  var panel = { boxSizing: "border-box", width: 472, maxWidth: "91%", padding: "22px 26px", borderRadius: 12 };
  function Destination(p) {
    if (p.to) return /* @__PURE__ */ StandaloneReact.createElement("div", { style: { ...stage } }, p.to);
    if (p.toSrc) return /* @__PURE__ */ StandaloneReact.createElement("div", { style: stage }, imageLayer(p.toSrc, "Destination scene"));
    const checkout = Boolean(p.product);
    return /* @__PURE__ */ StandaloneReact.createElement(Plate, { bg: checkout ? "#eceff4" : "#fff" }, /* @__PURE__ */ StandaloneReact.createElement("div", { style: { ...panel, background: "#fff", border: checkout ? "1px solid #d8dee5" : "none", textAlign: checkout ? "left" : "center" } }, /* @__PURE__ */ StandaloneReact.createElement("strong", { style: { fontSize: 34, letterSpacing: "-.045em" } }, p.destinationTitle), checkout && /* @__PURE__ */ StandaloneReact.createElement("p", { style: { borderBlock: "1px solid #e5e8ed", paddingBlock: 14 } }, p.product), /* @__PURE__ */ StandaloneReact.createElement("div", { style: { background: checkout ? "#217acc" : "#8acc0b", color: checkout ? "white" : "#152300", borderRadius: 5, padding: 10, marginTop: 16, textAlign: "center", fontSize: 14 } }, p.action)));
  }
  return __toCommonJS(stdin_exports);
})();

const edit = {"first":0,"last":72,"play":1.2,"hold":1.45,"fps":60,"board":false,"iris":true,"analytics":false,"fadeIn":false};
const standaloneDefaults = {"prompt":"Now add a checkout flow and a page for custom orders.","brand":{"accent":"#41aaf3"},"destinationTitle":"Checkout","product":"Custom order","action":"Continue to payment","toSrc":""};
const standaloneFrames = 159;
function StandaloneClip(input) {
  const props = {...standaloneDefaults, ...input};
  return StandaloneView.cut(Clip,StandaloneView.Destination,props,edit);
}
export {StandaloneClip as default, standaloneDefaults as defaults, fps, standaloneFrames as frames};
