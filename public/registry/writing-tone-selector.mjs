// Writing Tone Selector · Draw onto a 640 × 360 logical canvas. Pass local time in seconds.

// motion/scenes/graphics.ts
function box(ctx, x, y, width, height, radius, color) {
  ctx.beginPath();
  ctx.roundRect(x, y, width, height, radius);
  ctx.fillStyle = color;
  ctx.fill();
}

// motion/scenes/shot-graphics.ts
function ease(t, a, b) {
  const p = Math.max(0, Math.min(1, (t - a) / (b - a)));
  return p * p * (3 - 2 * p);
}
function keys(t, stops) {
  for (let i = 1; i < stops.length; i++) {
    const [b, y] = stops[i];
    if (t <= b) {
      const [a, x] = stops[i - 1];
      return x + (y - x) * ease(t, a, b);
    }
  }
  return stops[stops.length - 1][1];
}
function wash(c, a, b) {
  const g = c.createLinearGradient(0, 0, 0, 360);
  g.addColorStop(0, a);
  g.addColorStop(1, b);
  c.fillStyle = g;
  c.fillRect(0, 0, 640, 360);
}
function pointer(c, x, y, k = 1) {
  c.save();
  c.translate(x, y);
  c.scale(k, k);
  c.beginPath();
  c.moveTo(0, 0);
  c.lineTo(0, 19);
  c.lineTo(5, 14);
  c.lineTo(9, 22);
  c.lineTo(12, 20);
  c.lineTo(8, 12);
  c.lineTo(15, 12);
  c.closePath();
  c.fillStyle = "#17181b";
  c.strokeStyle = "#fff";
  c.lineWidth = 1.25;
  c.fill();
  c.stroke();
  c.restore();
}
function text(c, str, x, y, size, color, align = "left", weight = 400, family = "Arial") {
  c.font = weight + " " + size + "px " + family;
  c.fillStyle = color;
  c.textAlign = align;
  c.textBaseline = "middle";
  c.fillText(str, x, y);
}
function fit(c, str, x, y, size, width, color, align = "left", weight = 400, family = "Arial") {
  c.font = weight + " " + size + "px " + family;
  const factor = Math.min(1, width / Math.max(1, c.measureText(str).width));
  text(c, str, x, y, size * factor, color, align, weight, family);
}

// motion/scenes/writing-tone-selector.ts
var component = {
  "id": "writing-tone-selector",
  "name": "Writing Tone Selector",
  "category": "Product UI & Devices",
  "type": "Editing sidebar",
  "description": "The camera moves into an editor toolbar as a click opens the paraphrasing panel and selects a writing style.",
  appearance: ["Light UI", "Dark UI"],
  roles: ["UI walkthrough"],
  motion: ["Camera zoom", "Cursor movement"],
  "tags": [
    "writing",
    "toolbar",
    "sidebar",
    "zoom",
    "selection"
  ],
  "source": {
    "id": "a2nYw3gao7E",
    "film": "Grammarly Paraphraser Agent",
    "creator": "Grammarly",
    "page": "/films/a2nYw3gao7E/",
    "video": "https://www.youtube.com/watch?v=a2nYw3gao7E",
    "startFrame": 676,
    "endFrame": 844,
    "startSeconds": 22.533333333333335,
    "endSeconds": 28.166666666666668
  },
  "fps": 30,
  "frames": 169,
  "posterFrame": 148
};
var defaults = { heading: "Paraphraser", styles: ["Academic", "Authentic", "Professional", "Streamlined", "Creative", "Simple"], document: "Solstice Inc. Annual Shareholder Mtg Notes", accent: "#15715d" };
function resolveEdits(options) {
  const color = options?.accent;
  return {
    heading: typeof options?.heading === "string" ? options.heading : defaults.heading,
    styles: Array.isArray(options?.styles) ? options.styles.filter((item) => typeof item === "string") : defaults.styles,
    document: typeof options?.document === "string" ? options.document : defaults.document,
    accent: typeof color === "string" && (color.startsWith("#") ? /^#(?:[\da-f]{3,4}|[\da-f]{6}|[\da-f]{8})$/i.test(color) : globalThis.CSS?.supports("color", color)) ? color : defaults.accent
  };
}
function draw(c, t, options = {}) {
  const p = resolveEdits(options), f = (Number.isFinite(t) ? t : 0) * 30, open = ease(f, 68, 94), pull = ease(f, 83, 121);
  wash(c, "#a9ceef", "#9d54dc");
  const right = 422 + 99 * pull, rail = right - 38, top = -380 + 387 * pull;
  box(c, -265, top, right + 265, 870, 10, "#fafbf9");
  const panel = 207 * open;
  c.save();
  c.beginPath();
  c.rect(0, 0, rail - panel, 360);
  c.clip();
  fit(c, p.document, -130, 40, 22, 540, "#27282a", "left", 700);
  const notes = ["Marketing", "Q4: What\u2019s coming up? Any quick update on past", "wins, new team members, and milestones.", "Product", "How did the launch go?", "What are the next steps?"];
  notes.forEach((v, i) => text(c, v, -105, 83 + i * 48, 17, "#38393a", "left", i === 0 || i === 3 ? 650 : 400));
  c.restore();
  box(c, rail - panel, 0, panel + 7, 360, 0, "#fff");
  c.save();
  c.beginPath();
  c.rect(rail - panel, 0, panel, 360);
  c.clip();
  const x = rail - panel + 16, dy = 50 - 73 * ease(f, 122, 161);
  text(c, "\u25A7", x, dy, 18, p.accent);
  text(c, p.heading, x, dy + 27, 13, "#121818", "left", 650);
  ["Your writing style can change as you", "rewrite. Use the list below to adapt", "your sentences to a specific situation."].forEach((v, i) => text(c, v, x, dy + 52 + i * 11, 8, "#444"));
  const styles = p.styles.slice(0, 7);
  const requested = styles.indexOf(options?.selectedStyle ?? "");
  const selected = requested >= 0 ? requested : Math.min(2, styles.length - 1);
  text(c, "Change writing style", x, dy + 101, 9, "#616563");
  styles.forEach((v, i) => {
    const y = dy + 118 + i * 29;
    box(c, x - 3, y - 9, 168, 24, 3, i === selected && f > 135 ? "#e8e9e8" : "#fafafa");
    text(c, v, x + 4, y + 3, 9, "#222", "left", 550);
  });
  c.restore();
  const iconY = 59 + 18 * pull;
  ["\u25C9", "\u2315", "\u2709", "\u2659", "\u25A7", "\u275E", "\u25C8"].forEach((v, i) => {
    const y = iconY + i * 34;
    if (i === 4 && f > 45) box(c, rail + 3, y - 12, 22, 24, 5, "#d5efdf");
    text(c, v, rail + 14, y, 20, p.accent, "center", 650);
  });
  const pointerX = keys(f, [[0, 515], [45, rail + 20], [62, rail + 14], [102, rail - 86], [142, rail - 94]]);
  const gestureY = keys(f, [[0, 308], [49, iconY + 140], [112, 188], [145, 185]]);
  const rowY = dy + 118 + selected * 29 + 3;
  const followRow = selected >= 0 && (styles.length < 3 || options?.selectedStyle !== void 0);
  const pointerY = gestureY + (followRow ? ease(f, 102, 135) * (rowY - gestureY) : 0);
  pointer(c, pointerX, pointerY, 0.67);
}
export {
  component,
  defaults,
  draw
};
