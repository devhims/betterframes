// ../video-components/save-to-collection-animation.jsx
import { createElement } from "react";

// ../video-components/src/components/FlyToTarget.tsx
import { useId } from "react";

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
var smooth = (p) => p * p * (3 - 2 * p);
var ease = (time, start, end) => smooth(progress(time, start, end));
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
function ArtworkTile({ item, x, y, w, h, index = 0 }) {
  return item.src ? /* @__PURE__ */ jsx("image", { href: item.src, x, y, width: w, height: h, preserveAspectRatio: "xMidYMid slice" }) : /* @__PURE__ */ jsxs("g", { children: [
    /* @__PURE__ */ jsx("rect", { x, y, width: w, height: h, fill: item.color || ["#c1c8b1", "#cc9e7c", "#627f96", "#d4c6ac"][index % 4] }),
    /* @__PURE__ */ jsx("circle", { cx: x + w * 0.7, cy: y + h * 0.32, r: Math.min(w, h) * 0.22, fill: "#ffffff45" }),
    /* @__PURE__ */ jsx("path", { d: `M${x} ${y + h * 0.85} Q${x + w * 0.35} ${y + h * 0.14} ${x + w * 0.66} ${y + h * 0.85}Z`, fill: "#00000025" }),
    /* @__PURE__ */ jsx(Text, { x: x + w * 0.08, y: y + h * 0.83, size: Math.min(25, w * 0.13), maxWidth: w * 0.84, fill: "#242b29", weight: 600, children: item.label })
  ] });
}

// ../video-components/src/components/FlyToTarget.tsx
import { Fragment, jsx as jsx2, jsxs as jsxs2 } from "react/jsx-runtime";
var source = { x: 80, y: 226, width: 288, height: 162 };
var destination = { x: 700, y: 272, width: 188, height: 70 };
function checkRect(rect, name) {
  if (![rect.x, rect.y, rect.width, rect.height].every(Number.isFinite) || rect.width <= 0 || rect.height <= 0) throw new Error(`${name} needs finite x/y and positive finite width/height.`);
}
function FlyToTarget({
  frame,
  fps: fps2 = 30,
  brand,
  artwork,
  children,
  title = "Save the moment.",
  sourceRect = source,
  targetRect = destination,
  sourceRadius = 14,
  startAt = 1.4,
  duration = 0.9,
  arcHeight = -80,
  endScale = 0.1,
  tilt = -8,
  arrivalDuration = 0.28,
  pulseScale = 1.08,
  showSource = true,
  targetLabel = "Collection",
  arrivalLabel = "Added",
  background,
  target,
  reducedMotion = false,
  ...rest
}) {
  const clipId = `fly-target-${useId().replace(/:/g, "")}`;
  const b = brandOf(brand), time = seconds(frame, fps2);
  checkRect(sourceRect, "sourceRect");
  checkRect(targetRect, "targetRect");
  if (!artwork && children == null) throw new Error("FlyToTarget needs artwork or static SVG children.");
  if (![duration, arrivalDuration].every((value) => Number.isFinite(value) && value > 0)) throw new Error("Flight and arrival durations must be positive and finite.");
  if (![startAt, sourceRadius].every((value) => Number.isFinite(value) && value >= 0)) throw new Error("startAt and sourceRadius must be finite and nonnegative.");
  if (!Number.isFinite(arcHeight) || Math.abs(arcHeight) > 1080 || !Number.isFinite(tilt) || Math.abs(tilt) > 45) throw new Error("arcHeight must be within \xB11080 pixels and tilt within \xB145 degrees.");
  if (!Number.isFinite(endScale) || endScale <= 0 || endScale > 1) throw new Error("endScale must be greater than 0 and at most 1.");
  if (!Number.isFinite(pulseScale) || pulseScale < 1 || pulseScale > 1.25) throw new Error("pulseScale must be between 1 and 1.25.");
  const arrivalAt = startAt + duration;
  const amount = ease(time, startAt, arrivalAt);
  const from = { x: sourceRect.x + sourceRect.width / 2, y: sourceRect.y + sourceRect.height / 2 };
  const to = { x: targetRect.x + targetRect.width / 2, y: targetRect.y + targetRect.height / 2 };
  const bow = 4 * amount * (1 - amount);
  const center = { x: from.x + (to.x - from.x) * amount, y: from.y + (to.y - from.y) * amount + bow * arcHeight };
  const scale = 1 + (endScale - 1) * amount;
  const phase = time < startAt ? "before" : time < arrivalAt ? "flying" : "arrived";
  const opacity = phase === "flying" && !reducedMotion ? 1 - ease(amount, 0.7, 1) : 0;
  const arrivalPulse = reducedMotion ? 0 : ease(time, arrivalAt, arrivalAt + arrivalDuration / 3) * (1 - ease(time, arrivalAt + arrivalDuration / 3, arrivalAt + arrivalDuration));
  const state = { time, phase, progress: amount, center, scale, rotation: bow * tilt, opacity, arrived: phase === "arrived", arrivalPulse };
  const targetScale = 1 + (pulseScale - 1) * arrivalPulse;
  const layer = (value) => typeof value === "function" ? value(state) : value;
  const targetContent = target === void 0 ? /* @__PURE__ */ jsxs2(Fragment, { children: [
    /* @__PURE__ */ jsx2("rect", { width: targetRect.width, height: targetRect.height, rx: 12, fill: b.surface, stroke: state.arrived ? b.accent : b.foreground, strokeOpacity: state.arrived ? 1 : 0.2 }),
    /* @__PURE__ */ jsx2(Text, { x: targetRect.width / 2, y: targetRect.height / 2, anchor: "middle", size: 18, fill: state.arrived ? b.accent : b.foreground, maxWidth: Math.max(1, targetRect.width - 24), children: state.arrived ? arrivalLabel : targetLabel })
  ] }) : layer(target);
  function item() {
    return /* @__PURE__ */ jsxs2("g", { clipPath: `url(#${clipId})`, children: [
      /* @__PURE__ */ jsx2("rect", { width: sourceRect.width, height: sourceRect.height, fill: b.surface }),
      children != null ? children : /* @__PURE__ */ jsx2(ArtworkTile, { item: artwork, x: 0, y: 0, w: sourceRect.width, h: sourceRect.height })
    ] });
  }
  return /* @__PURE__ */ jsxs2(Stage, { brand, label: title, ...rest, style: { overflow: "hidden", ...rest.style }, children: [
    /* @__PURE__ */ jsx2("defs", { children: /* @__PURE__ */ jsx2("clipPath", { id: clipId, children: /* @__PURE__ */ jsx2("rect", { width: sourceRect.width, height: sourceRect.height, rx: Math.min(sourceRadius, sourceRect.width / 2, sourceRect.height / 2) }) }) }),
    layer(background),
    showSource && /* @__PURE__ */ jsx2("g", { "data-fly-source": "original", transform: `translate(${sourceRect.x} ${sourceRect.y})`, children: item() }),
    /* @__PURE__ */ jsx2("g", { "data-fly-target": "destination", transform: `translate(${to.x} ${to.y}) scale(${targetScale}) translate(${-targetRect.width / 2} ${-targetRect.height / 2})`, children: targetContent }),
    phase === "flying" && !reducedMotion && /* @__PURE__ */ jsx2("g", { "data-fly-copy": "moving", opacity, transform: `translate(${center.x} ${center.y}) rotate(${state.rotation}) scale(${scale}) translate(${-sourceRect.width / 2} ${-sourceRect.height / 2})`, children: item() })
  ] });
}

// ../video-components/save-to-collection-animation.jsx
var defaults = {
  "title": "Save to collection",
  "artwork": {
    "label": "Built with Claude",
    "src": "/component-art/ref-eizoki/p41.webp"
  },
  "sourceRect": {
    "x": 80,
    "y": 226,
    "width": 288,
    "height": 162
  },
  "targetRect": {
    "x": 700,
    "y": 272,
    "width": 188,
    "height": 70
  },
  "sourceRadius": 14,
  "startAt": 0.5,
  "duration": 0.64,
  "arcHeight": -80,
  "endScale": 0.1,
  "tilt": -8,
  "arrivalDuration": 0.28,
  "pulseScale": 1.08,
  "showSource": true,
  "reducedMotion": false,
  "brand": {
    "background": "#f7f6f2",
    "surface": "#ffffff",
    "foreground": "#1d1d1b",
    "accent": "#38363b",
    "fontFamily": "Arial, sans-serif"
  }
};
var fps = 30;
var frames = 66;
function Clip({ frame = 0, ...props }) {
  return createElement(FlyToTarget, { fps, ...defaults, ...props, frame });
}
export {
  Clip as default,
  defaults,
  fps,
  frames
};
