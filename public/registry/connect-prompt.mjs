// Integration Command Input · Draw onto a 640 × 360 logical canvas. Pass local time in seconds.

// components/motion/base44/source.ts
var sourceFilm = {
  id: "base44-superagent-study",
  film: "Base44 Superagent",
  creator: "Lordy Visuals",
  page: "/film/base44-superagent-study/",
  video: "/reference-films/base44-superagent.mp4"
};

// components/motion/base44/parts.ts
var clamp = (value) => Math.max(0, Math.min(1, value));
var face = '"Helvetica Neue", Arial, sans-serif';
function countAt(text, progress) {
  const letters = Array.from(text);
  return letters.slice(0, Math.round(letters.length * clamp(progress))).join("");
}
function drawTypedLine(ctx, {
  text,
  x,
  baseline,
  progress = 1,
  size = 20,
  fontFamily = face,
  weight = 300,
  color = "#101010",
  tracking = 0,
  caret = false,
  caretHeight = size,
  caretGap = 3
}) {
  ctx.save();
  ctx.font = weight + " " + size + "px " + fontFamily;
  ctx.textAlign = "left";
  ctx.textBaseline = "alphabetic";
  ctx.letterSpacing = tracking + "px";
  ctx.fillStyle = color;
  const visible = countAt(text, progress);
  ctx.fillText(visible, x, baseline);
  if (caret) {
    const end = x + ctx.measureText(visible).width + caretGap;
    ctx.fillRect(end, baseline - (size * 0.72 + caretHeight) / 2, Math.max(1, size * 0.048), caretHeight);
  }
  ctx.restore();
}
function panel(ctx, x, y, w, h, r, fill) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.fillStyle = fill;
  ctx.fill();
}
function drawPrompt(ctx, {
  x,
  y,
  width = 655,
  text,
  progress = 1,
  caret = true,
  hint = "",
  label = "Suggestions",
  color = "#101010",
  surface = "#fcfcfc",
  surround = "#d6d6d6",
  fontFamily = face
}) {
  ctx.save();
  ctx.translate(x, y);
  panel(ctx, -14, -16, width + 28, 130, 30, surround);
  panel(ctx, 0, 0, width, 84, 14, surface);
  drawTypedLine(ctx, { text: "+", x: 20, baseline: 53, size: 34, color: "#777777", fontFamily });
  ctx.save();
  ctx.beginPath();
  ctx.rect(44, 0, Math.max(0, width - 56), 84);
  ctx.clip();
  drawTypedLine(ctx, {
    text,
    x: 50,
    baseline: 53,
    size: 36,
    tracking: -0.63,
    progress,
    caret,
    caretHeight: 42,
    fontFamily,
    color
  });
  ctx.restore();
  if (hint) {
    drawTypedLine(ctx, { text: label, x: 8, baseline: 103, size: 14, weight: 400, tracking: -0.6, color, fontFamily });
    ctx.font = "400 14px " + fontFamily;
    ctx.letterSpacing = "-.6px";
    drawTypedLine(ctx, {
      text: " \u203A " + hint,
      x: 9 + ctx.measureText(label).width,
      baseline: 103,
      size: 14,
      tracking: -0.22,
      color: "#929292",
      fontFamily
    });
  }
  ctx.restore();
}

// components/motion/scenes/timing.ts
function frameAt(seconds, frames, fps) {
  return Math.max(0, Math.min(frames - 1, Math.floor(seconds * fps + 1e-8)));
}
function valueAt(frame, keys) {
  for (let i = 1; i < keys.length; i++) {
    const [end, b] = keys[i];
    if (frame <= end) {
      const [start, a] = keys[i - 1];
      return a + (b - a) * Math.max(0, (frame - start) / (end - start));
    }
  }
  return keys[keys.length - 1][1];
}
function typedAt(frame, cues2, sourceLength) {
  let count = 0;
  for (const [start, length] of cues2) {
    if (frame < start) break;
    count = length;
  }
  return count / sourceLength;
}

// components/motion/scenes/connect-prompt.ts
var component = {
  id: "connect-prompt",
  name: "Integration Command Input",
  category: "Agents & Prompts",
  type: "Prompt input",
  description: "A connection command types into a moving prompt field with an insertion caret and a suggested completion.",
  appearance: ["Minimal", "Light UI"],
  roles: ["Feature demo", "Workflow step"],
  motion: ["Typewriter", "Slide"],
  tags: ["prompt", "command", "input", "composer", "typing", "caret", "suggestion"],
  source: { ...sourceFilm, startFrame: 401, endFrame: 471 },
  fps: 60,
  frames: 124,
  posterFrame: 49
};
var defaults = { text: "Connect with Slack", hint: "Contact LordyVisuals for explainer videos", ink: "#101010" };
var panelX = [[0, 194], [17, 194], [23, 193], [31, 190], [39, 185], [47, 177], [51, 171], [55, 163], [59, 154], [63, 141], [66, 128], [68, 117], [69, 109], [70, 99]];
var panelY = [[0, 155], [1, 150], [3, 143], [7, 136], [11, 133], [17, 131.5]];
var cues = [[0, 4], [1, 5], [4, 6], [8, 7], [12, 8], [15, 9], [19, 10], [23, 11], [26, 12], [30, 13], [34, 14], [37, 15], [41, 16], [44, 17], [48, 18]];
function draw(ctx, seconds, options = {}) {
  const f = frameAt(seconds, component.frames, component.fps);
  const { text, hint, ink } = { ...defaults, ...options };
  drawPrompt(ctx, {
    x: valueAt(options.sourceEdit ? f : Math.min(f, 49), panelX),
    y: valueAt(f, panelY),
    text,
    hint,
    progress: options.sourceEdit ? typedAt(f, cues, 18) : typedAt(f - 10, cues, 18),
    caret: f < 60,
    color: ink
  });
}
export {
  component,
  defaults,
  draw
};
