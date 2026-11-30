// ../video-components/thumbnail-to-fullscreen-transition.jsx
import { createElement } from "react";

// ../video-components/src/components/CardToSceneTransition.tsx
import { useId } from "react";

// ../video-components/src/icons.ts
var phosphor = {
  "arrow-up": "M208.49,120.49a12,12,0,0,1-17,0L140,69V216a12,12,0,0,1-24,0V69L64.49,120.49a12,12,0,0,1-17-17l72-72a12,12,0,0,1,17,0l72,72A12,12,0,0,1,208.49,120.49Z",
  "at": "M128,24a104,104,0,0,0,0,208c21.51,0,44.1-6.48,60.43-17.33a8,8,0,0,0-8.86-13.33C166,210.38,146.21,216,128,216a88,88,0,1,1,88-88c0,26.45-10.88,32-20,32s-20-5.55-20-32V88a8,8,0,0,0-16,0v4.26a48,48,0,1,0,5.93,65.1c6,12,16.35,18.64,30.07,18.64,22.54,0,36-17.94,36-48A104.11,104.11,0,0,0,128,24Zm0,136a32,32,0,1,1,32-32A32,32,0,0,1,128,160Z",
  "brackets-curly": "M43.18,128a29.78,29.78,0,0,1,8,10.26c4.8,9.9,4.8,22,4.8,33.74,0,24.31,1,36,24,36a8,8,0,0,1,0,16c-17.48,0-29.32-6.14-35.2-18.26-4.8-9.9-4.8-22-4.8-33.74,0-24.31-1-36-24-36a8,8,0,0,1,0-16c23,0,24-11.69,24-36,0-11.72,0-23.84,4.8-33.74C50.68,38.14,62.52,32,80,32a8,8,0,0,1,0,16C57,48,56,59.69,56,84c0,11.72,0,23.84-4.8,33.74A29.78,29.78,0,0,1,43.18,128ZM240,120c-23,0-24-11.69-24-36,0-11.72,0-23.84-4.8-33.74C205.32,38.14,193.48,32,176,32a8,8,0,0,0,0,16c23,0,24,11.69,24,36,0,11.72,0,23.84,4.8,33.74a29.78,29.78,0,0,0,8,10.26,29.78,29.78,0,0,0-8,10.26c-4.8,9.9-4.8,22-4.8,33.74,0,24.31-1,36-24,36a8,8,0,0,0,0,16c17.48,0,29.32-6.14,35.2-18.26,4.8-9.9,4.8-22,4.8-33.74,0-24.31,1-36,24-36a8,8,0,0,0,0-16Z",
  "broadcast": "M128,88a40,40,0,1,0,40,40A40,40,0,0,0,128,88Zm0,64a24,24,0,1,1,24-24A24,24,0,0,1,128,152Zm73.71,7.14a80,80,0,0,1-14.08,22.2,8,8,0,0,1-11.92-10.67,63.95,63.95,0,0,0,0-85.33,8,8,0,1,1,11.92-10.67,80.08,80.08,0,0,1,14.08,84.47ZM69,103.09a64,64,0,0,0,11.26,67.58,8,8,0,0,1-11.92,10.67,79.93,79.93,0,0,1,0-106.67A8,8,0,1,1,80.29,85.34,63.77,63.77,0,0,0,69,103.09ZM248,128a119.58,119.58,0,0,1-34.29,84,8,8,0,1,1-11.42-11.2,103.9,103.9,0,0,0,0-145.56A8,8,0,1,1,213.71,44,119.58,119.58,0,0,1,248,128ZM53.71,200.78A8,8,0,1,1,42.29,212a119.87,119.87,0,0,1,0-168,8,8,0,1,1,11.42,11.2,103.9,103.9,0,0,0,0,145.56Z",
  "caret-down": "M213.66,101.66l-80,80a8,8,0,0,1-11.32,0l-80-80A8,8,0,0,1,53.66,90.34L128,164.69l74.34-74.35a8,8,0,0,1,11.32,11.32Z",
  "chat-circle-text": "M168,112a8,8,0,0,1-8,8H96a8,8,0,0,1,0-16h64A8,8,0,0,1,168,112Zm-8,24H96a8,8,0,0,0,0,16h64a8,8,0,0,0,0-16Zm72-8A104,104,0,0,1,79.12,219.82L45.07,231.17a16,16,0,0,1-20.24-20.24l11.35-34.05A104,104,0,1,1,232,128Zm-16,0A88,88,0,1,0,51.81,172.06a8,8,0,0,1,.66,6.54L40,216,77.4,203.53a7.85,7.85,0,0,1,2.53-.42,8,8,0,0,1,4,1.08A88,88,0,0,0,216,128Z",
  "check": "M232.49,80.49l-128,128a12,12,0,0,1-17,0l-56-56a12,12,0,1,1,17-17L96,183,215.51,63.51a12,12,0,0,1,17,17Z",
  "check-circle-fill": "M128,24A104,104,0,1,0,232,128,104.11,104.11,0,0,0,128,24Zm45.66,85.66-56,56a8,8,0,0,1-11.32,0l-24-24a8,8,0,0,1,11.32-11.32L112,148.69l50.34-50.35a8,8,0,0,1,11.32,11.32Z",
  "check-square": "M173.66,98.34a8,8,0,0,1,0,11.32l-56,56a8,8,0,0,1-11.32,0l-24-24a8,8,0,0,1,11.32-11.32L112,148.69l50.34-50.35A8,8,0,0,1,173.66,98.34ZM224,48V208a16,16,0,0,1-16,16H48a16,16,0,0,1-16-16V48A16,16,0,0,1,48,32H208A16,16,0,0,1,224,48ZM208,208V48H48V208H208Z",
  "check-square-fill": "M208,32H48A16,16,0,0,0,32,48V208a16,16,0,0,0,16,16H208a16,16,0,0,0,16-16V48A16,16,0,0,0,208,32Zm-34.34,77.66-56,56a8,8,0,0,1-11.32,0l-24-24a8,8,0,0,1,11.32-11.32L112,148.69l50.34-50.35a8,8,0,0,1,11.32,11.32Z",
  "check-square-offset": "M224,48V208a16,16,0,0,1-16,16H136a8,8,0,0,1,0-16h72V48H48v96a8,8,0,0,1-16,0V48A16,16,0,0,1,48,32H208A16,16,0,0,1,224,48ZM125.66,154.34a8,8,0,0,0-11.32,0L64,204.69,45.66,186.34a8,8,0,0,0-11.32,11.32l24,24a8,8,0,0,0,11.32,0l56-56A8,8,0,0,0,125.66,154.34Z",
  "command": "M180,144H160V112h20a36,36,0,1,0-36-36V96H112V76a36,36,0,1,0-36,36H96v32H76a36,36,0,1,0,36,36V160h32v20a36,36,0,1,0,36-36ZM160,76a20,20,0,1,1,20,20H160ZM56,76a20,20,0,0,1,40,0V96H76A20,20,0,0,1,56,76ZM96,180a20,20,0,1,1-20-20H96Zm16-68h32v32H112Zm68,88a20,20,0,0,1-20-20V160h20a20,20,0,0,1,0,40Z",
  "cursor-fill": "M220.49,207.8,207.8,220.49a12,12,0,0,1-17,0l-56.57-56.57L115,214.08l-.13.33A15.84,15.84,0,0,1,100.26,224l-.78,0a15.82,15.82,0,0,1-14.41-11L32.8,52.92A15.95,15.95,0,0,1,52.92,32.8L213,85.07a16,16,0,0,1,1.41,29.8l-.33.13-50.16,19.27,56.57,56.56A12,12,0,0,1,220.49,207.8Z",
  "dots-six-vertical": "M104,60A12,12,0,1,1,92,48,12,12,0,0,1,104,60Zm60,12a12,12,0,1,0-12-12A12,12,0,0,0,164,72ZM92,116a12,12,0,1,0,12,12A12,12,0,0,0,92,116Zm72,0a12,12,0,1,0,12,12A12,12,0,0,0,164,116ZM92,184a12,12,0,1,0,12,12A12,12,0,0,0,92,184Zm72,0a12,12,0,1,0,12,12A12,12,0,0,0,164,184Z",
  "dots-three": "M140,128a12,12,0,1,1-12-12A12,12,0,0,1,140,128Zm56-12a12,12,0,1,0,12,12A12,12,0,0,0,196,116ZM60,116a12,12,0,1,0,12,12A12,12,0,0,0,60,116Z",
  "file-text": "M213.66,82.34l-56-56A8,8,0,0,0,152,24H56A16,16,0,0,0,40,40V216a16,16,0,0,0,16,16H200a16,16,0,0,0,16-16V88A8,8,0,0,0,213.66,82.34ZM160,51.31,188.69,80H160ZM200,216H56V40h88V88a8,8,0,0,0,8,8h48V216Zm-32-80a8,8,0,0,1-8,8H96a8,8,0,0,1,0-16h64A8,8,0,0,1,168,136Zm0,32a8,8,0,0,1-8,8H96a8,8,0,0,1,0-16h64A8,8,0,0,1,168,168Z",
  "folder-simple-fill": "M232,88V200.89A15.13,15.13,0,0,1,216.89,216H40a16,16,0,0,1-16-16V64A16,16,0,0,1,40,48H93.33a16.12,16.12,0,0,1,9.6,3.2L130.67,72H216A16,16,0,0,1,232,88Z",
  "hand-pointing-fill": "M224,104v50.93c0,46.2-36.85,84.55-83,85.06A83.71,83.71,0,0,1,80.6,215.4C58.79,192.33,34.15,136,34.15,136a16,16,0,0,1,6.53-22.23c7.66-4,17.1-.84,21.4,6.62l21,36.44a6.09,6.09,0,0,0,6,3.09l.12,0A8.19,8.19,0,0,0,96,151.74V32a16,16,0,0,1,16.77-16c8.61.4,15.23,7.82,15.23,16.43V104a8,8,0,0,0,8.53,8,8.17,8.17,0,0,0,7.47-8.25V88a16,16,0,0,1,16.77-16c8.61.4,15.23,7.82,15.23,16.43V112a8,8,0,0,0,8.53,8,8.17,8.17,0,0,0,7.47-8.25v-7.28c0-8.61,6.62-16,15.23-16.43A16,16,0,0,1,224,104Z",
  "image": "M216,40H40A16,16,0,0,0,24,56V200a16,16,0,0,0,16,16H216a16,16,0,0,0,16-16V56A16,16,0,0,0,216,40Zm0,16V158.75l-26.07-26.06a16,16,0,0,0-22.63,0l-20,20-44-44a16,16,0,0,0-22.62,0L40,149.37V56ZM40,172l52-52,80,80H40Zm176,28H194.63l-36-36,20-20L216,181.38V200ZM144,100a12,12,0,1,1,12,12A12,12,0,0,1,144,100Z",
  "link-simple": "M87.5,151.52l64-64a12,12,0,0,1,17,17l-64,64a12,12,0,0,1-17-17Zm131-114a60.08,60.08,0,0,0-84.87,0L103.51,67.61a12,12,0,0,0,17,17l30.07-30.06a36,36,0,0,1,50.93,50.92L171.4,135.52a12,12,0,1,0,17,17l30.08-30.06A60.09,60.09,0,0,0,218.45,37.55ZM135.52,171.4l-30.07,30.08a36,36,0,0,1-50.92-50.93l30.06-30.07a12,12,0,0,0-17-17L37.55,133.58a60,60,0,0,0,84.88,84.87l30.06-30.07a12,12,0,0,0-17-17Z",
  "magnifying-glass": "M229.66,218.34l-50.07-50.06a88.11,88.11,0,1,0-11.31,11.31l50.06,50.07a8,8,0,0,0,11.32-11.32ZM40,112a72,72,0,1,1,72,72A72.08,72.08,0,0,1,40,112Z",
  "pencil-simple": "M227.31,73.37,182.63,28.68a16,16,0,0,0-22.63,0L36.69,152A15.86,15.86,0,0,0,32,163.31V208a16,16,0,0,0,16,16H92.69A15.86,15.86,0,0,0,104,219.31L227.31,96a16,16,0,0,0,0-22.63ZM92.69,208H48V163.31l88-88L180.69,120ZM192,108.68,147.31,64l24-24L216,84.68Z",
  "plus": "M224,128a8,8,0,0,1-8,8H136v80a8,8,0,0,1-16,0V136H40a8,8,0,0,1,0-16h80V40a8,8,0,0,1,16,0v80h80A8,8,0,0,1,224,128Z",
  "sparkle": "M197.58,129.06,146,110l-19-51.62a15.92,15.92,0,0,0-29.88,0L78,110l-51.62,19a15.92,15.92,0,0,0,0,29.88L78,178l19,51.62a15.92,15.92,0,0,0,29.88,0L146,178l51.62-19a15.92,15.92,0,0,0,0-29.88ZM137,164.22a8,8,0,0,0-4.74,4.74L112,223.85,91.78,169A8,8,0,0,0,87,164.22L32.15,144,87,123.78A8,8,0,0,0,91.78,119L112,64.15,132.22,119a8,8,0,0,0,4.74,4.74L191.85,144ZM144,40a8,8,0,0,1,8-8h16V16a8,8,0,0,1,16,0V32h16a8,8,0,0,1,0,16H184V64a8,8,0,0,1-16,0V48H152A8,8,0,0,1,144,40ZM248,88a8,8,0,0,1-8,8h-8v8a8,8,0,0,1-16,0V96h-8a8,8,0,0,1,0-16h8V72a8,8,0,0,1,16,0v8h8A8,8,0,0,1,248,88Z",
  "spinner-gap": "M136,32V64a8,8,0,0,1-16,0V32a8,8,0,0,1,16,0Zm88,88H192a8,8,0,0,0,0,16h32a8,8,0,0,0,0-16Zm-45.09,47.6a8,8,0,0,0-11.31,11.31l22.62,22.63a8,8,0,0,0,11.32-11.32ZM128,184a8,8,0,0,0-8,8v32a8,8,0,0,0,16,0V192A8,8,0,0,0,128,184ZM77.09,167.6,54.46,190.22a8,8,0,0,0,11.32,11.32L88.4,178.91A8,8,0,0,0,77.09,167.6ZM72,128a8,8,0,0,0-8-8H32a8,8,0,0,0,0,16H64A8,8,0,0,0,72,128ZM65.78,54.46A8,8,0,0,0,54.46,65.78L77.09,88.4A8,8,0,0,0,88.4,77.09Z",
  "square": "M208,32H48A16,16,0,0,0,32,48V208a16,16,0,0,0,16,16H208a16,16,0,0,0,16-16V48A16,16,0,0,0,208,32Zm0,176H48V48H208V208Z",
  "squares-four": "M104,40H56A16,16,0,0,0,40,56v48a16,16,0,0,0,16,16h48a16,16,0,0,0,16-16V56A16,16,0,0,0,104,40Zm0,64H56V56h48v48Zm96-64H152a16,16,0,0,0-16,16v48a16,16,0,0,0,16,16h48a16,16,0,0,0,16-16V56A16,16,0,0,0,200,40Zm0,64H152V56h48v48Zm-96,32H56a16,16,0,0,0-16,16v48a16,16,0,0,0,16,16h48a16,16,0,0,0,16-16V152A16,16,0,0,0,104,136Zm0,64H56V152h48v48Zm96-64H152a16,16,0,0,0-16,16v48a16,16,0,0,0,16,16h48a16,16,0,0,0,16-16V152A16,16,0,0,0,200,136Zm0,64H152V152h48v48Z",
  "stack": "M230.91,172A8,8,0,0,1,228,182.91l-96,56a8,8,0,0,1-8.06,0l-96-56A8,8,0,0,1,36,169.09l92,53.65,92-53.65A8,8,0,0,1,230.91,172ZM220,121.09l-92,53.65L36,121.09A8,8,0,0,0,28,134.91l96,56a8,8,0,0,0,8.06,0l96-56A8,8,0,1,0,220,121.09ZM24,80a8,8,0,0,1,4-6.91l96-56a8,8,0,0,1,8.06,0l96,56a8,8,0,0,1,0,13.82l-96,56a8,8,0,0,1-8.06,0l-96-56A8,8,0,0,1,24,80Zm23.88,0L128,126.74,208.12,80,128,33.26Z",
  "translate": "M247.15,212.42l-56-112a8,8,0,0,0-14.31,0l-21.71,43.43A88,88,0,0,1,108,126.93,103.65,103.65,0,0,0,135.69,64H160a8,8,0,0,0,0-16H104V32a8,8,0,0,0-16,0V48H32a8,8,0,0,0,0,16h87.63A87.76,87.76,0,0,1,96,116.35a87.74,87.74,0,0,1-19-31,8,8,0,1,0-15.08,5.34A103.63,103.63,0,0,0,84,127a87.55,87.55,0,0,1-52,17,8,8,0,0,0,0,16,103.46,103.46,0,0,0,64-22.08,104.18,104.18,0,0,0,51.44,21.31l-26.6,53.19a8,8,0,0,0,14.31,7.16L148.94,192h70.11l13.79,27.58A8,8,0,0,0,240,224a8,8,0,0,0,7.15-11.58ZM156.94,176,184,121.89,211.05,176Z",
  "video": "M164.44,105.34l-48-32A8,8,0,0,0,104,80v64a8,8,0,0,0,12.44,6.66l48-32a8,8,0,0,0,0-13.32ZM120,129.05V95l25.58,17ZM216,40H40A16,16,0,0,0,24,56V168a16,16,0,0,0,16,16H216a16,16,0,0,0,16-16V56A16,16,0,0,0,216,40Zm0,128H40V56H216V168Zm16,40a8,8,0,0,1-8,8H32a8,8,0,0,1,0-16H224A8,8,0,0,1,232,208Z",
  "youtube-logo": "M164.44,121.34l-48-32A8,8,0,0,0,104,96v64a8,8,0,0,0,12.44,6.66l48-32a8,8,0,0,0,0-13.32ZM120,145.05V111l25.58,17ZM234.33,69.52a24,24,0,0,0-14.49-16.4C185.56,39.88,131,40,128,40s-57.56-.12-91.84,13.12a24,24,0,0,0-14.49,16.4C19.08,79.5,16,97.74,16,128s3.08,48.5,5.67,58.48a24,24,0,0,0,14.49,16.41C69,215.56,120.4,216,127.34,216h1.32c6.94,0,58.37-.44,91.18-13.11a24,24,0,0,0,14.49-16.41c2.59-10,5.67-28.22,5.67-58.48S236.92,79.5,234.33,69.52Zm-15.49,113a8,8,0,0,1-4.77,5.49c-31.65,12.22-85.48,12-86,12H128c-.54,0-54.33.2-86-12a8,8,0,0,1-4.77-5.49C34.8,173.39,32,156.57,32,128s2.8-45.39,5.16-54.47A8,8,0,0,1,41.93,68c30.52-11.79,81.66-12,85.85-12h.27c.54,0,54.38-.18,86,12a8,8,0,0,1,4.77,5.49C221.2,82.61,224,99.43,224,128S221.2,173.39,218.84,182.47Z"
};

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
var curves = {
  smooth,
  sharp: (p) => p < 0.5 ? 4 * p ** 3 : 1 - (2 - 2 * p) ** 3 / 2,
  expo: (p) => p >= 1 ? 1 : 1 - 2 ** (-10 * p),
  squish: (p) => {
    const t = clamp(p);
    if (t < 0.5) return 4 * t ** 3;
    const u = 2 * t - 1;
    return 0.5 + 0.5 * (1 - (1 - u) ** 3 + 3 * u ** 2 * (1 - u) ** 2);
  }
};
function checkCurve(name, prop) {
  if (!Object.hasOwn(curves, name)) throw new Error(`${prop} must be one of: ${Object.keys(curves).join(", ")}.`);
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
function Hand({ x, y, pressed = 0, fill = "#ffffff", size = 36 }) {
  const s = size / 256 * (1 - 0.08 * pressed);
  return /* @__PURE__ */ jsx("path", { d: phosphor["hand-pointing-fill"], fill, stroke: "#171517", strokeWidth: 16, strokeLinejoin: "round", paintOrder: "stroke", transform: `translate(${x} ${y}) scale(${s}) translate(-112 -18)` });
}
function ArtworkTile({ item, x, y, w, h, index = 0 }) {
  return item.src ? /* @__PURE__ */ jsx("image", { href: item.src, x, y, width: w, height: h, preserveAspectRatio: "xMidYMid slice" }) : /* @__PURE__ */ jsxs("g", { children: [
    /* @__PURE__ */ jsx("rect", { x, y, width: w, height: h, fill: item.color || ["#c1c8b1", "#cc9e7c", "#627f96", "#d4c6ac"][index % 4] }),
    /* @__PURE__ */ jsx("circle", { cx: x + w * 0.7, cy: y + h * 0.32, r: Math.min(w, h) * 0.22, fill: "#ffffff45" }),
    /* @__PURE__ */ jsx("path", { d: `M${x} ${y + h * 0.85} Q${x + w * 0.35} ${y + h * 0.14} ${x + w * 0.66} ${y + h * 0.85}Z`, fill: "#00000025" }),
    /* @__PURE__ */ jsx(Text, { x: x + w * 0.08, y: y + h * 0.83, size: Math.min(25, w * 0.13), maxWidth: w * 0.84, fill: "#242b29", weight: 600, children: item.label })
  ] });
}

// ../video-components/src/components/CardToSceneTransition.tsx
import { Fragment, jsx as jsx2, jsxs as jsxs2 } from "react/jsx-runtime";
var source = { x: 636, y: 184, width: 252, height: 142 };
var destination = { x: 0, y: 0, width: 960, height: 540 };
var center = { x: 0.5, y: 0.5 };
var mix = (a, b, amount) => a * (1 - amount) + b * amount;
function checkRect(rect, name) {
  if (![rect.x, rect.y, rect.width, rect.height].every(Number.isFinite) || rect.width <= 0 || rect.height <= 0) throw new Error(`${name} needs finite x/y and positive finite width/height.`);
}
function checkFocus(focus) {
  if (![focus.x, focus.y].every((value) => Number.isFinite(value) && value >= 0 && value <= 1)) throw new Error("Image focus x/y must be between 0 and 1.");
}
function CardToSceneTransition({
  frame,
  fps: fps2 = 30,
  brand,
  artwork,
  title = "From card to scene.",
  imageWidth = 1920,
  imageHeight = 1080,
  sourceRect = source,
  destinationRect = destination,
  sourceFocus = center,
  destinationFocus = center,
  sourceRadius = 18,
  destinationRadius = 0,
  mode = "zoom",
  curve = "smooth",
  startAt = 1.6,
  duration = 1.15,
  click = false,
  clickFrom,
  from,
  to,
  reducedMotion = false,
  ...rest
}) {
  const id = `card-scene-${useId().replace(/:/g, "")}`;
  const b = brandOf(brand), time = seconds(frame, fps2);
  checkRect(sourceRect, "sourceRect");
  checkRect(destinationRect, "destinationRect");
  checkFocus(sourceFocus);
  checkFocus(destinationFocus);
  if (mode !== "zoom" && mode !== "reveal") throw new Error('mode must be "zoom" or "reveal".');
  const reveal = mode === "reveal";
  checkCurve(curve, "curve");
  if (![imageWidth, imageHeight, duration].every((value) => Number.isFinite(value) && value > 0)) throw new Error("Image dimensions and duration must be positive and finite.");
  if (![sourceRadius, destinationRadius, startAt].every((value) => Number.isFinite(value) && value >= 0)) throw new Error("Corner radii and startAt must be finite and nonnegative.");
  if (clickFrom && ![clickFrom.x, clickFrom.y].every(Number.isFinite)) throw new Error("clickFrom needs finite x and y.");
  const linear = progress(time, startAt, startAt + duration);
  const amount = curves[curve](linear);
  const pressed = click ? progress(time, startAt - 0.12, startAt) * (1 - progress(time, startAt, startAt + 0.16)) : 0;
  const dip = reducedMotion ? 0 : 0.035 * pressed;
  const grown = {
    x: mix(sourceRect.x, destinationRect.x, amount),
    y: mix(sourceRect.y, destinationRect.y, amount),
    width: mix(sourceRect.width, destinationRect.width, amount),
    height: mix(sourceRect.height, destinationRect.height, amount)
  };
  const rect = {
    x: grown.x + grown.width * dip / 2,
    y: grown.y + grown.height * dip / 2,
    width: grown.width * (1 - dip),
    height: grown.height * (1 - dip)
  };
  const focus = { x: clamp(mix(sourceFocus.x, destinationFocus.x, amount)), y: clamp(mix(sourceFocus.y, destinationFocus.y, amount)) };
  const radius = Math.max(0, mix(sourceRadius, destinationRadius, amount));
  const fade = smooth(linear);
  const target = { x: sourceRect.x + sourceRect.width / 2, y: sourceRect.y + sourceRect.height / 2 };
  const enter = clickFrom ?? { x: clamp(target.x + 120, 20, 940), y: clamp(target.y + 190, 20, 520) };
  const glide = reducedMotion ? 1 : curves.sharp(progress(time, Math.max(0, startAt - 0.85), Math.max(0, startAt - 0.25)));
  const pointer = { x: mix(enter.x, target.x, glide), y: mix(enter.y, target.y, glide) };
  const pointerOpacity = click ? progress(time, Math.max(0, startAt - 0.95), Math.max(0, startAt - 0.8)) * (1 - progress(time, startAt + 0.1, startAt + 0.35)) : 0;
  function surface(bounds, point, corner, suffix, overlay, overlayOpacity, borderOpacity) {
    const frameRect = reveal ? destinationRect : bounds, framePoint = reveal ? destinationFocus : point;
    const scale = Math.max(frameRect.width / imageWidth, frameRect.height / imageHeight);
    const x = clamp(frameRect.x + frameRect.width / 2 - imageWidth * framePoint.x * scale, frameRect.x + frameRect.width - imageWidth * scale, frameRect.x);
    const y = clamp(frameRect.y + frameRect.height / 2 - imageHeight * framePoint.y * scale, frameRect.y + frameRect.height - imageHeight * scale, frameRect.y);
    const r = Math.min(corner, bounds.width / 2, bounds.height / 2);
    const clip = `${id}-${suffix}`;
    return /* @__PURE__ */ jsxs2("g", { "data-card-surface": suffix, children: [
      /* @__PURE__ */ jsx2("defs", { children: /* @__PURE__ */ jsx2("clipPath", { id: clip, children: /* @__PURE__ */ jsx2("rect", { "data-transition-clip": suffix, ...bounds, rx: r }) }) }),
      /* @__PURE__ */ jsxs2("g", { clipPath: `url(#${clip})`, children: [
        /* @__PURE__ */ jsx2("rect", { ...bounds, fill: b.surface }),
        /* @__PURE__ */ jsxs2("g", { "data-shared-image": suffix, transform: `translate(${x} ${y}) scale(${scale})`, children: [
          /* @__PURE__ */ jsx2("title", { children: artwork.label }),
          /* @__PURE__ */ jsx2(ArtworkTile, { item: artwork, x: 0, y: 0, w: imageWidth, h: imageHeight })
        ] }),
        overlay && /* @__PURE__ */ jsx2("g", { "data-card-layer": "incoming", opacity: overlayOpacity, children: overlay })
      ] }),
      /* @__PURE__ */ jsx2("rect", { ...bounds, rx: r, fill: "none", stroke: b.foreground, strokeOpacity: borderOpacity })
    ] });
  }
  return /* @__PURE__ */ jsxs2(Stage, { brand, label: title, ...rest, style: { overflow: "hidden", ...rest.style }, children: [
    reducedMotion ? /* @__PURE__ */ jsxs2(Fragment, { children: [
      /* @__PURE__ */ jsxs2("g", { "data-card-layout": "source", opacity: 1 - fade, children: [
        from,
        surface(sourceRect, sourceFocus, sourceRadius, "source", null, 0, 0.16)
      ] }),
      /* @__PURE__ */ jsx2("g", { "data-card-layout": "destination", opacity: fade, children: surface(destinationRect, destinationFocus, destinationRadius, "destination", to, 1, 0) })
    ] }) : /* @__PURE__ */ jsxs2(Fragment, { children: [
      from && /* @__PURE__ */ jsx2("g", { "data-card-layer": "outgoing", opacity: 1 - ease(amount, 0, 0.65), children: from }),
      surface(rect, focus, radius, "moving", to, ease(amount, 0.65, 1), 0.16 * Math.max(0, 1 - amount))
    ] }),
    pointerOpacity > 0 && /* @__PURE__ */ jsx2("g", { "data-card-pointer": "click", "aria-hidden": "true", opacity: pointerOpacity, style: { pointerEvents: "none" }, children: /* @__PURE__ */ jsx2(Hand, { x: pointer.x, y: pointer.y, pressed }) })
  ] });
}

// ../video-components/thumbnail-to-fullscreen-transition.jsx
var defaults = {
  "title": "",
  "artwork": {
    "label": "Mountain window",
    "src": "/component-art/ref-eizoki/window-view.jpg"
  },
  "imageWidth": 640,
  "imageHeight": 360,
  "sourceRect": {
    "x": 636,
    "y": 184,
    "width": 252,
    "height": 142
  },
  "destinationRect": {
    "x": 0,
    "y": 0,
    "width": 960,
    "height": 540
  },
  "sourceFocus": {
    "x": 0.5,
    "y": 0.5
  },
  "destinationFocus": {
    "x": 0.5,
    "y": 0.5
  },
  "sourceRadius": 18,
  "destinationRadius": 0,
  "mode": "zoom",
  "curve": "squish",
  "startAt": 1.2,
  "duration": 0.8,
  "click": true,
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
var frames = 90;
function Clip({ frame = 0, ...props }) {
  return createElement(CardToSceneTransition, { fps, ...defaults, ...props, frame });
}
export {
  Clip as default,
  defaults,
  fps,
  frames
};
