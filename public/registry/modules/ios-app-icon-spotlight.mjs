// <stdin>
import { createElement } from "react";

// components/motion/shared/icon-spotlight.jsx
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

// public/component-art/002/openai.svg
var openai_default = 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" width="256" height="260" preserveAspectRatio="xMidYMid" viewBox="0 0 256 260"><path fill="%231d1b19" d="M239.184 106.203a64.716 64.716 0 0 0-5.576-53.103C219.452 28.459 191 15.784 163.213 21.74A65.586 65.586 0 0 0 52.096 45.22a64.716 64.716 0 0 0-43.23 31.36c-14.31 24.602-11.061 55.634 8.033 76.74a64.665 64.665 0 0 0 5.525 53.102c14.174 24.65 42.644 37.324 70.446 31.36a64.72 64.72 0 0 0 48.754 21.744c28.481.025 53.714-18.361 62.414-45.481a64.767 64.767 0 0 0 43.229-31.36c14.137-24.558 10.875-55.423-8.083-76.483Zm-97.56 136.338a48.397 48.397 0 0 1-31.105-11.255l1.535-.87 51.67-29.825a8.595 8.595 0 0 0 4.247-7.367v-72.85l21.845 12.636c.218.111.37.32.409.563v60.367c-.056 26.818-21.783 48.545-48.601 48.601Zm-104.466-44.61a48.345 48.345 0 0 1-5.781-32.589l1.534.921 51.722 29.826a8.339 8.339 0 0 0 8.441 0l63.181-36.425v25.221a.87.87 0 0 1-.358.665l-52.335 30.184c-23.257 13.398-52.97 5.431-66.404-17.803ZM23.549 85.38a48.499 48.499 0 0 1 25.58-21.333v61.39a8.288 8.288 0 0 0 4.195 7.316l62.874 36.272-21.845 12.636a.819.819 0 0 1-.767 0L41.353 151.53c-23.211-13.454-31.171-43.144-17.804-66.405v.256Zm179.466 41.695-63.08-36.63L161.73 77.86a.819.819 0 0 1 .768 0l52.233 30.184a48.6 48.6 0 0 1-7.316 87.635v-61.391a8.544 8.544 0 0 0-4.4-7.213Zm21.742-32.69-1.535-.922-51.619-30.081a8.39 8.39 0 0 0-8.492 0L99.98 99.808V74.587a.716.716 0 0 1 .307-.665l52.233-30.133a48.652 48.652 0 0 1 72.236 50.391v.205ZM88.061 139.097l-21.845-12.585a.87.87 0 0 1-.41-.614V65.685a48.652 48.652 0 0 1 79.757-37.346l-1.535.87-51.67 29.825a8.595 8.595 0 0 0-4.246 7.367l-.051 72.697Zm11.868-25.58 28.138-16.217 28.188 16.218v32.434l-28.086 16.218-28.188-16.218-.052-32.434Z" /></svg>';

// components/motion/shared/icon-spotlight.jsx
import { jsx, jsxs } from "react/jsx-runtime";
var appNames = ["Home", "Passwords", "Google Earth", "App Store", "ChatGPT", "Messages", "Google Drive", "Find My", "Notes"];
function Glyph({ item, paint }) {
  if (item.src || item.label === "ChatGPT") return /* @__PURE__ */ jsx("image", { href: item.src || openai_default, x: "-39", y: "-39", width: "78", height: "78" });
  switch (item.label) {
    case "Home":
      return /* @__PURE__ */ jsx("g", { children: ["#ed880e", "#f8a516", "#ffbc34", "#ffcf59"].map((fill, i) => /* @__PURE__ */ jsx("path", { transform: `scale(${1 - i * 0.16})`, d: "M-42-7 0-44 20-28v-9h10v17L43-8v6h-7v38h-71V-2h-7Z", fill }, i)) });
    case "Passwords":
      return /* @__PURE__ */ jsx("g", { children: ["#f3c523", "#67cb64", "#20afe4"].map((c, i) => /* @__PURE__ */ jsxs("g", { transform: `translate(${i * 13 - 15} -9)`, children: [
        /* @__PURE__ */ jsx("path", { d: "M-9 13a20 20 0 1 1 22-1l-3 6 6 7-6 6 6 5-12 14-12-9V16Z", fill: c, stroke: "white", strokeWidth: "3" }),
        /* @__PURE__ */ jsx("circle", { cx: "2", cy: "-11", r: "4.5", fill: "white" })
      ] }, c)) });
    case "Google Earth":
      return /* @__PURE__ */ jsxs("g", { clipPath: paint("earth"), children: [
        /* @__PURE__ */ jsx("circle", { r: "37", fill: "#c0e3ff" }),
        /* @__PURE__ */ jsx("path", { d: "M-41-10q20-30 42-3T44-8V42h-85", fill: "#81aff5" }),
        /* @__PURE__ */ jsx("path", { d: "M-41 5q14-34 43-4t44-8v50h-87", fill: "#447cef" }),
        /* @__PURE__ */ jsx("path", { d: "M-40 18Q-28-8-6 12t51-5v38h-85", fill: "#2453ce" })
      ] });
    case "App Store":
      return /* @__PURE__ */ jsx("path", { d: "m-13-34 35 63M2-34l-28 49m-10 0h42m12 0h12m-55 11-3 5", stroke: "white", strokeWidth: "8", strokeLinecap: "round", fill: "none" });
    case "Messages":
      return /* @__PURE__ */ jsx("path", { d: "M-41-3a41 33 0 1 1 24 30l-14 7 5-12Q-41 13-41-3", fill: "white" });
    case "Google Drive":
      return /* @__PURE__ */ jsxs("g", { children: [
        /* @__PURE__ */ jsx("path", { d: "m-42 13 27-46H7L-20 13z", fill: "#00aa5b" }),
        /* @__PURE__ */ jsx("path", { d: "M-15-33H8l34 49H16z", fill: "#ffbd09" }),
        /* @__PURE__ */ jsx("path", { d: "M-42 13h84L28 35h-56z", fill: "#4385ed" }),
        /* @__PURE__ */ jsx("path", { d: "m-42 13 14 22 13-22", fill: "#00863c" }),
        /* @__PURE__ */ jsx("path", { d: "m16 13 12 22 14-22", fill: "#ea4335" })
      ] });
    case "Find My":
      return /* @__PURE__ */ jsxs("g", { children: [
        /* @__PURE__ */ jsx("circle", { r: "48", fill: "#78f489" }),
        /* @__PURE__ */ jsx("circle", { r: "36", fill: "#35d561", stroke: "#a2ffa5" }),
        /* @__PURE__ */ jsx("circle", { r: "25", fill: "#1dbd55", stroke: "#a2ffa5" }),
        /* @__PURE__ */ jsx("path", { d: "M0 0l-17-43q19-9 38 1z", fill: "#299de8" }),
        /* @__PURE__ */ jsx("circle", { r: "13", fill: "white" }),
        /* @__PURE__ */ jsx("circle", { r: "8.5", fill: "#199af0" })
      ] });
    case "Notes":
      return /* @__PURE__ */ jsxs("g", { children: [
        /* @__PURE__ */ jsx("path", { d: "M-56-23v-34H56v34Z", fill: "#ffcf35" }),
        /* @__PURE__ */ jsx("path", { d: "M-55-21H55", stroke: "#bd9f60", strokeDasharray: "2 2" }),
        /* @__PURE__ */ jsx("path", { d: "M-55 1H55m-110 23H55m-110 22H55", stroke: "#babbbf", strokeWidth: "1.5" })
      ] });
    case "Mail":
      return /* @__PURE__ */ jsxs("g", { fill: "none", stroke: "#fff", strokeWidth: "4", children: [
        /* @__PURE__ */ jsx("rect", { x: "-36", y: "-24", width: "72", height: "48", rx: "6" }),
        /* @__PURE__ */ jsx("path", { d: "m-34-22 34 28 34-28" })
      ] });
    case "Calendar":
      return /* @__PURE__ */ jsxs("g", { textAnchor: "middle", children: [
        /* @__PURE__ */ jsx("text", { y: "-17", fill: "#ec5c54", fontSize: "13", children: "TUE" }),
        /* @__PURE__ */ jsx("text", { y: "25", fontSize: "44", children: "24" })
      ] });
    case "Safari":
      return /* @__PURE__ */ jsxs("g", { children: [
        /* @__PURE__ */ jsx("circle", { r: "40", fill: "#169ce8" }),
        /* @__PURE__ */ jsx("path", { d: "m25-30-18 38-31 22 17-38Z", fill: "white" }),
        /* @__PURE__ */ jsx("path", { d: "m25-30-18 38-14-16Z", fill: "#f0544c" })
      ] });
    default:
      return /* @__PURE__ */ jsx("text", { textAnchor: "middle", y: "12", fontSize: "34", fill: "#283652", children: item.label?.slice(0, 2) });
  }
}
function IconSpotlight({ frame, fps: fps2, items = appNames, focusIndex = 4, focusAt = 1.12, badge = "3", title = "ChatGPT", brand = {}, style }) {
  const f = Math.min(49, Math.max(0, frame * 30 / fps2)), id = useId(), paint = (k) => "url(#" + id + k + ")";
  const apps = items.slice(0, 9).map((v) => typeof v === "string" ? { label: v } : v);
  const selected = Math.max(0, Math.min(apps.length - 1, focusIndex));
  const enter = progress(f, 0, 11), focus = progress(f, focusAt * 30, focusAt * 30 + 11);
  const [scale] = track(f, [[0, 0.79], [6, 0.81], [14, 0.85], [20, 0.85], [32, 0.85]]);
  const zoom = scale + 0.52 * focus, dx = (selected % 3 - 1) * 158, dy = (Math.floor(selected / 3) - 1) * 138;
  const fills = { "App Store": paint("app"), Mail: paint("app"), Messages: paint("messages") };
  return /* @__PURE__ */ jsxs("svg", { viewBox: "0 0 640 360", role: "img", "aria-label": title, style: { display: "block", width: "100%", ...style }, fontFamily: brand.fontFamily || "Arial", children: [
    /* @__PURE__ */ jsxs("defs", { children: [
      /* @__PURE__ */ jsxs("linearGradient", { id: id + "back", x2: "1", y2: "1", children: [
        /* @__PURE__ */ jsx("stop", { stopColor: "#3b84c4" }),
        /* @__PURE__ */ jsx("stop", { offset: ".56", stopColor: "#27689e" }),
        /* @__PURE__ */ jsx("stop", { offset: "1", stopColor: "#48319a" })
      ] }),
      /* @__PURE__ */ jsxs("linearGradient", { id: id + "orb", x1: ".25", x2: ".89", y2: "1", children: [
        /* @__PURE__ */ jsx("stop", { stopColor: "#3577bc" }),
        /* @__PURE__ */ jsx("stop", { offset: ".5", stopColor: "#397cb6" }),
        /* @__PURE__ */ jsx("stop", { offset: ".74", stopColor: "#91bab0" }),
        /* @__PURE__ */ jsx("stop", { offset: ".86", stopColor: "#c9a076" }),
        /* @__PURE__ */ jsx("stop", { offset: "1", stopColor: "#f9ca95" })
      ] }),
      /* @__PURE__ */ jsxs("linearGradient", { id: id + "top", x2: ".85", y2: "1", children: [
        /* @__PURE__ */ jsx("stop", { stopColor: "#599ec2" }),
        /* @__PURE__ */ jsx("stop", { offset: ".64", stopColor: "#689aaf" }),
        /* @__PURE__ */ jsx("stop", { offset: "1", stopColor: "#d2a477" })
      ] }),
      /* @__PURE__ */ jsxs("linearGradient", { id: id + "app", x2: "0", y2: "1", children: [
        /* @__PURE__ */ jsx("stop", { stopColor: "#29d1ff" }),
        /* @__PURE__ */ jsx("stop", { offset: "1", stopColor: "#0a69ed" })
      ] }),
      /* @__PURE__ */ jsxs("linearGradient", { id: id + "messages", x2: "0", y2: "1", children: [
        /* @__PURE__ */ jsx("stop", { stopColor: "#92fb7a" }),
        /* @__PURE__ */ jsx("stop", { offset: "1", stopColor: "#16cc4c" })
      ] }),
      /* @__PURE__ */ jsx("clipPath", { id: id + "earth", children: /* @__PURE__ */ jsx("circle", { r: "37" }) }),
      /* @__PURE__ */ jsx("clipPath", { id: id + "tile", children: /* @__PURE__ */ jsx("rect", { x: "-55", y: "-55", width: "110", height: "110", rx: "24" }) })
    ] }),
    /* @__PURE__ */ jsx("rect", { width: "640", height: "360", fill: "#000" }),
    /* @__PURE__ */ jsxs("g", { children: [
      /* @__PURE__ */ jsx("rect", { width: "640", height: "360", fill: brand.background || paint("back") }),
      /* @__PURE__ */ jsx("ellipse", { cx: "206", cy: "375", rx: "215", ry: "190", fill: "#3c685d" }),
      /* @__PURE__ */ jsx("ellipse", { cx: "300", cy: "-53", rx: "365", ry: "395", fill: paint("orb") }),
      /* @__PURE__ */ jsx("path", { d: "M-30-40h422Q355 95 225 129 56 183 9 97Z", fill: paint("top") }),
      /* @__PURE__ */ jsx("path", { d: "M20 88q65 262 320 251Q206 412 111 363 47 273 20 88", fill: "#b6ba59", opacity: ".85" })
    ] }),
    /* @__PURE__ */ jsx("g", { transform: `translate(${320 - dx * zoom * focus} ${180 - dy * zoom * focus}) scale(${zoom})`, children: apps.map((item, i) => {
      const x = (i % 3 - 1) * 158, y = (Math.floor(i / 3) - 1) * 138, focal = i === selected;
      const spin = focal ? -10 * (1 - enter) : 0;
      return /* @__PURE__ */ jsxs("g", { opacity: focal ? 0.75 + 0.25 * enter : 0.25 + 0.75 * enter, transform: `translate(${x} ${y}) rotate(${spin})`, children: [
        /* @__PURE__ */ jsxs("g", { clipPath: paint("tile"), children: [
          /* @__PURE__ */ jsx("rect", { x: "-55", y: "-55", width: "110", height: "110", fill: item.color || fills[item.label] || "#fcfcfc" }),
          /* @__PURE__ */ jsx("g", { opacity: focal ? 0.65 + 0.35 * enter : 1, transform: focal ? `scale(${0.88 + 0.12 * enter})` : void 0, children: /* @__PURE__ */ jsx(Glyph, { item, paint }) })
        ] }),
        focal && String(badge) !== "" && /* @__PURE__ */ jsxs("g", { transform: "translate(50 -50)", opacity: progress(f, 6, 13), children: [
          /* @__PURE__ */ jsx("rect", { x: "-18", y: "-18", width: "37", height: "36", rx: "18", fill: "#e64344" }),
          /* @__PURE__ */ jsx("text", { y: "7", textAnchor: "middle", fontSize: "22", fill: "white", children: badge })
        ] })
      ] }, i);
    }) })
  ] });
}

// <stdin>
var defaults = {
  "items": [
    {
      "label": "Home"
    },
    {
      "label": "Passwords"
    },
    {
      "label": "Google Earth"
    },
    {
      "label": "App Store"
    },
    {
      "label": "ChatGPT"
    },
    {
      "label": "Messages"
    },
    {
      "label": "Google Drive"
    },
    {
      "label": "Find My"
    },
    {
      "label": "Notes"
    }
  ],
  "title": "ChatGPT",
  "focusIndex": 4,
  "focusAt": 1.12,
  "badge": "3"
};
var fps = 30;
var frames = 74;
function Clip(props) {
  return createElement(IconSpotlight, { frame: 0, fps, ...defaults, ...props });
}
export {
  Clip as default,
  defaults,
  fps,
  frames
};
