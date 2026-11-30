// ../video-components/animated-task-checklist.jsx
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
var settle = (time, start = 0, duration = 0.4) => 1 - (1 - progress(time, start, start + duration)) ** 3;
function Stage({ brand, children, label, className, style, transparent = false }) {
  const b = brandOf(brand);
  return /* @__PURE__ */ jsxs("svg", { xmlns: "http://www.w3.org/2000/svg", viewBox: "0 0 960 540", role: "img", "aria-label": label, className, style: { display: "block", width: "100%", height: "auto", aspectRatio: "16 / 9", fontFamily: b.fontFamily, ...style }, children: [
    !transparent && /* @__PURE__ */ jsx("rect", { width: "960", height: "540", fill: b.background }),
    children
  ] });
}
function Box({ x, y, w, h, fill, r = 8, stroke }) {
  return /* @__PURE__ */ jsx("rect", { x, y, width: w, height: h, rx: r, fill, stroke });
}
function Text({ x, y, children, size = 24, fill = "#252522", weight = 400, anchor = "start", maxWidth, opacity = 1 }) {
  const estimate = Array.from(String(children)).length * size * 0.55, fit = maxWidth ? Math.min(size, size * maxWidth / Math.max(1, estimate)) : size;
  return /* @__PURE__ */ jsx("text", { x, y, fill, fontSize: fit, fontWeight: weight, textAnchor: anchor, dominantBaseline: "middle", opacity, children });
}

// ../video-components/src/components/TaskQueue.tsx
import { jsx as jsx2, jsxs as jsxs2 } from "react/jsx-runtime";
function TaskQueue({ frame, fps: fps2 = 30, brand, tasks, title = "Build queue", startAt = 0.7, interval = 0.65, ...rest }) {
  const b = brandOf(brand), t = seconds(frame, fps2), p = settle(t), count = Math.min(tasks.length, Math.max(0, Math.floor((t - startAt) / Math.max(0.1, interval))));
  return /* @__PURE__ */ jsx2(Stage, { brand, label: "Task queue", ...rest, children: /* @__PURE__ */ jsxs2("g", { opacity: p, transform: `translate(0 ${28 * (1 - p)})`, children: [
    /* @__PURE__ */ jsx2(Box, { x: 170, y: 65, w: 620, h: 410, fill: b.surface, r: 15 }),
    /* @__PURE__ */ jsx2(Text, { x: 201, y: 109, size: 27, weight: 600, fill: b.foreground, children: title }),
    /* @__PURE__ */ jsx2(Text, { x: 755, y: 109, size: 17, anchor: "end", fill: b.accent, children: (count + (rest.taskOffset ?? 0)) + " / " + (rest.taskTotal ?? tasks.length) }),
    tasks.slice(0, 5).map((task, i) => {
      const done = i < count, y = 161 + i * 58;
      return /* @__PURE__ */ jsxs2("g", { children: [
        /* @__PURE__ */ jsx2(Box, { x: 192, y, w: 576, h: 46, fill: b.background }),
        /* @__PURE__ */ jsx2(Box, { x: 208, y: y + 13, w: 20, h: 20, fill: done ? b.accent : b.surface, r: 4 }),
        done && /* @__PURE__ */ jsx2("path", { d: `m212 ${y + 22} 4 5 8-10`, stroke: b.surface, fill: "none", strokeWidth: 2 }),
        /* @__PURE__ */ jsx2(Text, { x: 244, y: y + 25, size: 20, fill: b.foreground, opacity: done ? 0.5 : 1, maxWidth: 500, children: task })
      ] }, i);
    })
  ] }) });
}

// ../video-components/animated-task-checklist.jsx
var defaults = {
  "title": "Build Queue",
  "tasks": [
    "Set up project",
    "Build the interface",
    "Connect the database",
    "Publish the app"
  ],
  "startAt": 0.7,
  "interval": 0.65,
  "brand": {
    "background": "#f7f6f2",
    "surface": "#ffffff",
    "foreground": "#1d1d1b",
    "accent": "#8055ef",
    "fontFamily": "Arial, sans-serif"
  }
};
var fps = 30;
var frames = 180;
function Clip({ frame = 0, ...props }) {
  return createElement(TaskQueue, { fps, ...defaults, ...props, frame });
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
    listPages: () => listPages
  });

  // components/motion/studies/standalone-edit.jsx
  var clamp = (value, lo, hi) => Math.max(lo, Math.min(hi, value));
  var fill = { position: "absolute", inset: 0, display: "grid", alignContent: "center" };
  var stage = { position: "relative", width: "100%", aspectRatio: "16/9", overflow: "hidden" };
  function listPages(Source, props, { field, limit, fps, frames }) {
    let items = props[field] || [];
    if (field === "phases") {
      items = items.flatMap((phase2) => {
        const tasks = phase2.tasks || [];
        if (tasks.length <= 2) return [phase2];
        return Array.from({ length: Math.ceil(tasks.length / 2) }, (_, i) => ({ ...phase2, tasks: tasks.slice(i * 2, i * 2 + 2) }));
      });
    }
    if (items.length <= limit) return /* @__PURE__ */ StandaloneReact.createElement(Source, { ...props, ...{ [field]: items } });
    if (field === "commands") {
      const selected = clamp(props.selectedIndex ?? 0, 0, items.length - 1);
      const start = clamp(selected - limit + 1, 0, items.length - limit);
      return /* @__PURE__ */ StandaloneReact.createElement(
        Source,
        {
          ...props,
          commands: items.slice(start, start + limit),
          selectedIndex: selected - start,
          details: props.details?.slice(start, start + limit),
          icons: props.icons?.slice(start, start + limit)
        }
      );
    }
    const count = Math.ceil(items.length / limit);
    const position = clamp((props.frame || 0) * fps / (props.fps || fps) / frames, 0, 1 - Number.EPSILON) * count;
    const page = Math.floor(position), phase = position - page;
    const pageView = (number, local2) => {
      const start = Math.min(number * limit, items.length - limit);
      const section = items.slice(start, start + limit);
      const title = props.title ? props.title + " \xB7 " + (number + 1) + " / " + count : props.title;
      const counters = field === "tasks" ? { taskOffset: start, taskTotal: items.length } : {};
      return /* @__PURE__ */ StandaloneReact.createElement(Source, { ...props, ...counters, fps, frame: local2, title, ...{ [field]: section } });
    };
    const overlap = page ? Math.max(0, (page + 1) * limit - items.length) / limit : 0;
    let local = Math.round((overlap + (1 - overlap) * Math.min(1, phase / 0.75)) * (frames - 1));
    if (field === "tasks") {
      const interval = Math.max(0.1, props.interval ?? 0.65), startAt = props.startAt ?? 0.7;
      const from = page ? startAt + Math.round(overlap * limit) * interval : 0;
      const to = startAt + limit * interval + 1 / fps;
      local = Math.ceil((from + (to - from) * Math.min(1, phase / 0.76)) * fps);
    }
    const blend = page ? Math.min(1, phase * frames / fps / count / 0.22) : 1;
    if (blend >= 1) return pageView(page, local);
    return /* @__PURE__ */ StandaloneReact.createElement("div", { style: stage }, /* @__PURE__ */ StandaloneReact.createElement("div", { style: fill }, pageView(page - 1, frames - 1)), /* @__PURE__ */ StandaloneReact.createElement("div", { style: { ...fill, opacity: blend } }, pageView(page, local)));
  }
  return __toCommonJS(stdin_exports);
})();

const edit = {"field":"tasks","limit":5,"frames":180,"fps":30};
const standaloneDefaults = {"title":"Build Queue","tasks":["Set up project","Build the interface","Connect the database","Publish the app"],"startAt":0.7,"interval":0.65,"brand":{"background":"#f7f6f2","surface":"#ffffff","foreground":"#1d1d1b","accent":"#8055ef","fontFamily":"Arial, sans-serif"}};
const standaloneFrames = 180;
function StandaloneClip(input) {
  const props = {...standaloneDefaults, ...input};
  return StandaloneView.listPages(Clip,props,edit);
}
export {StandaloneClip as default, standaloneDefaults as defaults, fps, standaloneFrames as frames};
