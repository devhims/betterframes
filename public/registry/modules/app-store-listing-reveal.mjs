// app-store-listing-reveal.jsx
import { createElement } from "react";

// components/motion/shared/app-store-listing.jsx
import { useId } from "react";

// public/component-art/002/openai.svg
var openai_default = 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" width="256" height="260" preserveAspectRatio="xMidYMid" viewBox="0 0 256 260"><path fill="%231d1b19" d="M239.184 106.203a64.716 64.716 0 0 0-5.576-53.103C219.452 28.459 191 15.784 163.213 21.74A65.586 65.586 0 0 0 52.096 45.22a64.716 64.716 0 0 0-43.23 31.36c-14.31 24.602-11.061 55.634 8.033 76.74a64.665 64.665 0 0 0 5.525 53.102c14.174 24.65 42.644 37.324 70.446 31.36a64.72 64.72 0 0 0 48.754 21.744c28.481.025 53.714-18.361 62.414-45.481a64.767 64.767 0 0 0 43.229-31.36c14.137-24.558 10.875-55.423-8.083-76.483Zm-97.56 136.338a48.397 48.397 0 0 1-31.105-11.255l1.535-.87 51.67-29.825a8.595 8.595 0 0 0 4.247-7.367v-72.85l21.845 12.636c.218.111.37.32.409.563v60.367c-.056 26.818-21.783 48.545-48.601 48.601Zm-104.466-44.61a48.345 48.345 0 0 1-5.781-32.589l1.534.921 51.722 29.826a8.339 8.339 0 0 0 8.441 0l63.181-36.425v25.221a.87.87 0 0 1-.358.665l-52.335 30.184c-23.257 13.398-52.97 5.431-66.404-17.803ZM23.549 85.38a48.499 48.499 0 0 1 25.58-21.333v61.39a8.288 8.288 0 0 0 4.195 7.316l62.874 36.272-21.845 12.636a.819.819 0 0 1-.767 0L41.353 151.53c-23.211-13.454-31.171-43.144-17.804-66.405v.256Zm179.466 41.695-63.08-36.63L161.73 77.86a.819.819 0 0 1 .768 0l52.233 30.184a48.6 48.6 0 0 1-7.316 87.635v-61.391a8.544 8.544 0 0 0-4.4-7.213Zm21.742-32.69-1.535-.922-51.619-30.081a8.39 8.39 0 0 0-8.492 0L99.98 99.808V74.587a.716.716 0 0 1 .307-.665l52.233-30.133a48.652 48.652 0 0 1 72.236 50.391v.205ZM88.061 139.097l-21.845-12.585a.87.87 0 0 1-.41-.614V65.685a48.652 48.652 0 0 1 79.757-37.346l-1.535.87-51.67 29.825a8.595 8.595 0 0 0-4.246 7.367l-.051 72.697Zm11.868-25.58 28.138-16.217 28.188 16.218v32.434l-28.086 16.218-28.188-16.218-.052-32.434Z" /></svg>';

// components/motion/shared/app-store-listing.jsx
import { jsx, jsxs } from "react/jsx-runtime";
var tileTrack = [
  [38, 257, 120, 114],
  [40, 246, 112, 116],
  [42, 233, 103, 116],
  [45, 220, 94, 113],
  [48, 212, 89, 111],
  [52, 208, 86, 106],
  [56, 204, 84, 103],
  [62, 201, 82, 100],
  [68, 200, 81, 98],
  [71, 197, 81, 98],
  [73, 190, 81, 98],
  [75, 175, 81, 97],
  [76, 208, 91, 132],
  [78, 188, 80, 141],
  [80, 176, 73, 145],
  [83, 161, 66, 150],
  [86, 148, 61, 152],
  [89, 138, 58, 153],
  [92, 130, 55, 154],
  [94, 125, 54, 154]
];
var actionTrack = [
  [46, 374, 183, 0, 0],
  [48, 369, 183, 21, 16],
  [50, 363, 179, 51, 28],
  [52, 357, 175, 72, 32],
  [54, 352, 173, 77, 32],
  [56, 348, 170, 72, 29],
  [59, 345, 168, 60, 25],
  [62, 342, 166, 56, 24],
  [65, 340, 165, 59, 26],
  [69, 337, 164, 61, 26],
  [73, 328, 164, 59, 26],
  [75, 312, 164, 58, 25],
  [76, 398, 201, 76, 34],
  [78, 393, 197, 86, 38],
  [80, 387, 194, 91, 39],
  [84, 375, 190, 94, 40],
  [88, 364, 188, 94, 40],
  [92, 357, 184, 94, 40],
  [93, 354, 189, 126, 44],
  [94, 350, 205, 158, 50]
];
var markTrack = [
  [80, 49, 72, 0],
  [82, 38, 68, -9],
  [84, 32, 56, -25],
  [86, 34, 46, -49],
  [88, 42, 40, -85],
  [89, 54, 39, -115],
  [90, 75, 38, -150],
  [91, 107, 35, -190]
];
var arrowTrack = [
  [81, 579, 186, 0],
  [83, 571, 177, -28],
  [85, 557, 164, -48],
  [87, 534, 147, -55],
  [89, 499, 126, -67],
  [90, 472, 117, -80],
  [91, 437, 119, -116],
  [92, 396, 153, -155],
  [93, 395, 142, 27],
  [94, 393, 133, 60]
];
var clamp = (t) => Math.min(1, Math.max(0, t));
function track(frame, stops) {
  const i = stops.findIndex(([at]) => at >= frame);
  if (i <= 0) return stops[i === 0 ? 0 : stops.length - 1].slice(1);
  const [first, ...from] = stops[i - 1], [last, ...to] = stops[i];
  const t = (frame - first) / (last - first);
  return from.map((v, j) => v + (to[j] - v) * t);
}
var ramp = (frame, start, end) => clamp((frame - start) / (end - start));
function Letters({ value, frame, start, spread, x, y, size, weight, fill, blue }) {
  const chars = Array.from(String(value));
  return /* @__PURE__ */ jsx("text", { x, fontSize: size, fontWeight: weight, xmlSpace: "preserve", children: chars.map((char, i) => {
    const t = ramp(
      frame,
      start + spread * i / Math.max(1, chars.length - 1),
      start + spread * i / Math.max(1, chars.length - 1) + 5
    );
    return /* @__PURE__ */ jsx("tspan", { y: y - 9 * (1 - t), opacity: t, fill: blue && t < 0.85 ? blue : fill, children: char }, i);
  }) });
}
function StatusBar({ frame, fill }) {
  return /* @__PURE__ */ jsxs("g", { fill, opacity: ramp(frame, 43, 50), children: [
    /* @__PURE__ */ jsx("text", { x: "9", y: "-48", fontSize: "13", fontWeight: "600", children: "15:20" }),
    [0, 1, 2, 3].map((i) => /* @__PURE__ */ jsx("rect", { x: 229 + i * 4, y: -51 - i * 1.6, width: "2.4", height: 3 + i * 1.6, rx: ".9", opacity: i < 2 ? 1 : 0.4 }, i)),
    /* @__PURE__ */ jsx("path", { d: "M248 -54 Q254 -59 260 -54 M250 -52 Q254 -55 258 -52 M252.5 -50 Q254 -51 255.5 -50", fill: "none", stroke: fill, strokeWidth: "1.7", strokeLinecap: "round" }),
    /* @__PURE__ */ jsx("rect", { x: "265", y: "-59", width: "18", height: "10", rx: "3" }),
    /* @__PURE__ */ jsx("rect", { x: "284", y: "-56", width: "1.4", height: "4", rx: ".7", opacity: ".5" }),
    /* @__PURE__ */ jsx("text", { x: "274", y: "-51", fontSize: "8.5", fill: "#080808", textAnchor: "middle", fontWeight: "700", children: "62" })
  ] });
}
var facts = [["298K RATINGS", "4.8", "\u2605\u2605\u2605\u2605\u2605"], ["AGE", "12+", "Years Old"], ["CHART", "No.1", "Productivity"]];
function StoreListing({
  frame,
  fps: fps2 = 30,
  first,
  name,
  subtitle,
  logoSrc,
  features,
  action,
  startAt = 0,
  content = {},
  images = {},
  assetBase,
  brand = {},
  cinematic,
  className,
  style
}) {
  const id = useId();
  const n = (cinematic?.sourceStart ?? first) + Math.max(0, frame / fps2 - startAt) * (cinematic?.sourceFps ?? 30);
  const [x, y, size] = track(n, tileTrack), scale = size / 99;
  const [markY, markSize, rotation] = track(n, markTrack);
  const [ax, ay, aw, ah] = track(n, actionTrack);
  const [arrowX, arrowY, arrowAngle] = track(n, arrowTrack);
  const fg = brand.foreground || "#fff", accent = brand.accent || "#078df7";
  const blue = "#327fbe", muted = "#969696";
  const copy = (s) => content[s] ?? s;
  const title = copy(name), publisher = copy(subtitle), label = copy(action);
  const mark = images.blossom ?? logoSrc ?? (assetBase ? assetBase + "/assets/blossom.png" : openai_default);
  const tileId = id + "-tile", clipId = id + "-icon", pillId = id + "-pill";
  const lift = 8 * (1 - ramp(n, 47, 59));
  return /* @__PURE__ */ jsxs(
    "svg",
    {
      xmlns: "http://www.w3.org/2000/svg",
      viewBox: "0 0 640 360",
      role: "img",
      "aria-label": title + " App Store listing",
      className,
      style: { width: "100%", height: "auto", display: "block", fontFamily: brand.fontFamily || "-apple-system, BlinkMacSystemFont, Arial, sans-serif", ...style },
      children: [
        /* @__PURE__ */ jsxs("defs", { children: [
          /* @__PURE__ */ jsxs("linearGradient", { id: tileId, x1: "0", x2: "1", y1: "0", y2: "1", children: [
            /* @__PURE__ */ jsx("stop", { stopColor: brand.surface || "#fafafa" }),
            /* @__PURE__ */ jsx("stop", { offset: ".52", stopColor: "#efefef" }),
            /* @__PURE__ */ jsx("stop", { offset: "1", stopColor: "#ccc" })
          ] }),
          /* @__PURE__ */ jsx("filter", { id: id + "-fall", x: "-40%", y: "-70%", width: "180%", height: "240%", children: /* @__PURE__ */ jsx("feGaussianBlur", { stdDeviation: `${1.1 * ramp(n, 87, 90)} ${2.8 * ramp(n, 87, 90)}` }) }),
          /* @__PURE__ */ jsx("clipPath", { id: clipId, children: /* @__PURE__ */ jsx("rect", { width: "99", height: "99", rx: "22" }) }),
          /* @__PURE__ */ jsx("clipPath", { id: pillId, children: /* @__PURE__ */ jsx("rect", { x: -aw / 2, y: -ah / 2, width: aw, height: ah, rx: ah / 2 }) })
        ] }),
        /* @__PURE__ */ jsx("rect", { width: "640", height: "360", fill: brand.background || "#000" }),
        /* @__PURE__ */ jsx("rect", { width: "640", height: "360", fill: "white", opacity: 0.88 * (1 - ramp(n, 38, 45.5)) }),
        /* @__PURE__ */ jsxs("g", { transform: `translate(${x} ${y}) scale(${scale})`, children: [
          /* @__PURE__ */ jsx(StatusBar, { frame: n, fill: fg }),
          /* @__PURE__ */ jsxs("g", { opacity: ramp(n, 45, 54), transform: `translate(0 ${-lift})`, children: [
            /* @__PURE__ */ jsx("path", { d: "M0 -24 L-7 -18 L0 -12", stroke: blue, strokeWidth: "1.8", fill: "none" }),
            /* @__PURE__ */ jsx("text", { x: "10", y: "-12", fill: blue, fontSize: "13", children: copy("Search") })
          ] }),
          /* @__PURE__ */ jsxs("g", { clipPath: `url(#${clipId})`, opacity: 1 - ramp(n, 89, 93), children: [
            /* @__PURE__ */ jsx("rect", { width: "99", height: "99", fill: `url(#${tileId})` }),
            mark && /* @__PURE__ */ jsx("g", { filter: n > 87 ? `url(#${id}-fall)` : void 0, children: /* @__PURE__ */ jsx(
              "image",
              {
                href: mark,
                x: 49.5 - markSize / 2,
                y: markY - markSize / 2,
                width: markSize,
                height: markSize,
                transform: `rotate(${rotation} 49.5 ${markY})`
              }
            ) })
          ] }),
          /* @__PURE__ */ jsx(Letters, { value: title, frame: n, start: 39, spread: 11, x: 110, y: 18, size: 17.5, weight: 600, fill: fg, blue }),
          /* @__PURE__ */ jsx(Letters, { value: publisher, frame: n, start: 48, spread: 5, x: 110, y: 37, size: 12.5, weight: 400, fill: muted }),
          /* @__PURE__ */ jsx("g", { transform: `translate(0 ${lift})`, opacity: ramp(n, 49, 56), children: /* @__PURE__ */ jsx("path", { d: "M273 80 H270 V91 H283 V80 H280", fill: "none", stroke: blue, strokeWidth: "1.5" }) }),
          n < 81 && /* @__PURE__ */ jsx("path", { d: "M277 84 V74 M274 77 L277 74 L280 77", transform: `translate(0 ${lift})`, opacity: ramp(n, 48, 57), fill: "none", stroke: blue, strokeLinecap: "round", strokeWidth: "1.4" }),
          /* @__PURE__ */ jsxs("g", { opacity: ramp(n, 48, 61), stroke: "#242424", strokeWidth: ".75", children: [
            /* @__PURE__ */ jsx("path", { d: "M2 113 H294 M2 189 H294" }),
            /* @__PURE__ */ jsx("path", { d: "M85 137 V170 M170 137 V170", opacity: ".65" })
          ] }),
          facts.map(([heading, value, sub], i) => {
            const center = [39, 129, 214][i], title2 = features?.[i] ?? heading;
            return /* @__PURE__ */ jsxs("g", { opacity: ramp(n, 47 + i, 57 + i), children: [
              /* @__PURE__ */ jsx("text", { x: center, y: "133", fill: muted, textAnchor: "middle", fontWeight: "600", fontSize: "9", children: copy(title2) }),
              /* @__PURE__ */ jsx("text", { x: center, y: "159", fill: muted, textAnchor: "middle", fontWeight: "600", fontSize: "17", opacity: ramp(n, 51 + i, 60 + i), children: copy(value) }),
              /* @__PURE__ */ jsx("text", { x: center, y: "177", fill: muted, textAnchor: "middle", fontSize: i === 0 ? 12 : 10.5, opacity: ramp(n, 49 + i, 60 + i), children: copy(sub) })
            ] }, heading);
          }),
          /* @__PURE__ */ jsxs("g", { opacity: ramp(n, 49, 57), transform: `translate(0 ${lift})`, children: [
            /* @__PURE__ */ jsxs("text", { y: "216", fill: fg, fontSize: "17.5", fontWeight: "650", children: [
              copy("What\u2019s New"),
              " ",
              /* @__PURE__ */ jsx("tspan", { fill: "#888", children: "\u203A" })
            ] }),
            /* @__PURE__ */ jsxs("g", { opacity: ramp(n, 53, 61), fontSize: "11", fill: muted, children: [
              /* @__PURE__ */ jsx("text", { y: "241", children: copy("Version 1.2025.245") }),
              /* @__PURE__ */ jsx("text", { x: "285", y: "241", textAnchor: "end", children: copy("3d ago") })
            ] }),
            /* @__PURE__ */ jsx("text", { y: "265", fill: "#d2d2d2", fontSize: "11.5", opacity: ramp(n, 55, 62), children: copy("Bug fixes and small improvements.") })
          ] })
        ] }),
        n >= 81 && /* @__PURE__ */ jsx("path", { d: "M0 7 V-6 M-4 -1 L0 -6 L4 -1", transform: `translate(${arrowX} ${arrowY}) rotate(${arrowAngle}) scale(${1 + 0.65 * ramp(n, 82, 90)})`, fill: "none", stroke: blue, strokeWidth: "1.4", strokeLinecap: "round", strokeLinejoin: "round" }),
        aw > 0 && /* @__PURE__ */ jsxs("g", { transform: `translate(${ax} ${ay}) rotate(${4 * ramp(n, 92, 94)})`, clipPath: `url(#${pillId})`, children: [
          /* @__PURE__ */ jsx("rect", { x: -aw / 2, y: -ah / 2, width: aw, height: ah, rx: ah / 2, fill: accent }),
          /* @__PURE__ */ jsx("rect", { x: -aw / 2, y: -ah / 2, width: aw, height: ah, rx: ah / 2, fill: "white", opacity: 0.42 * ramp(n, 92, 94) }),
          /* @__PURE__ */ jsx("text", { y: 4.5 * scale - 24 * ramp(n, 92, 94), fill: "white", fontSize: 13 * scale, textAnchor: "middle", fontWeight: "550", children: label })
        ] })
      ]
    }
  );
}

// app-store-listing-reveal.jsx
var defaults = {
  "name": "ChatGPT",
  "subtitle": "OpenAI",
  "action": "Open",
  "logoSrc": null,
  "features": [
    "298K RATINGS",
    "AGE",
    "CHART"
  ],
  "brand": {
    "background": "#000000",
    "surface": "#fafafa",
    "foreground": "#ffffff",
    "accent": "#078df7",
    "fontFamily": "-apple-system, BlinkMacSystemFont, Arial, sans-serif"
  },
  "startAt": 0
};
var fps = 30;
var frames = 38;
function Clip(props) {
  return createElement(StoreListing, { frame: 0, fps, first: 38, ...defaults, ...props });
}
export {
  Clip as default,
  defaults,
  fps,
  frames
};
