// Writing Persona Picker · Draw onto a 640 × 360 logical canvas. Pass local time in seconds.

// components/motion/scenes/graphics.ts
function box(ctx, x, y, width, height, radius, color) {
  ctx.beginPath();
  ctx.roundRect(x, y, width, height, radius);
  ctx.fillStyle = color;
  ctx.fill();
}

// components/motion/scenes/shot-graphics.ts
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

// components/motion/studies/tile-art.ts
function tileArt(rgb64, index64, w, h, tileWidth, tileHeight, transparentIndex = -1) {
  let sheet;
  return function tile(ctx, index, x, y, width, height) {
    if (!sheet) {
      sheet = new OffscreenCanvas(w, h);
      const pen = sheet.getContext("2d"), image = pen.createImageData(w, h);
      const rgb = atob(rgb64), indices = typeof index64 === "function" ? index64() : atob(index64);
      for (let i = 0; i < indices.length; i++) {
        const index2 = indices.charCodeAt(i);
        const color = index2 * 3;
        const dest = i * 4;
        image.data[dest] = rgb.charCodeAt(color);
        image.data[dest + 1] = rgb.charCodeAt(color + 1);
        image.data[dest + 2] = rgb.charCodeAt(color + 2);
        image.data[dest + 3] = index2 === transparentIndex ? 0 : 255;
      }
      pen.putImageData(image, 0, 0);
    }
    const columns = w / tileWidth;
    ctx.drawImage(sheet, index % columns * tileWidth, Math.floor(index / columns) * tileHeight, tileWidth, tileHeight, x, y, width, height);
  };
}

// components/motion/studies/voice-portraits.ts
var portrait = tileArt(
  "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",
  168,
  42,
  42,
  42
);

// components/motion/scenes/voice-personas.ts
var component = {
  "id": "voice-personas",
  "name": "Writing Persona Picker",
  "category": "Agents & Prompts",
  "type": "Persona selection",
  "description": "A pointer moves through four illustrated author profiles, highlighting the voice and tone of each one.",
  appearance: ["Illustrated", "Light UI"],
  roles: ["Feature demo", "UI walkthrough"],
  motion: ["Cursor movement", "Highlight"],
  "tags": [
    "writing",
    "voice",
    "persona",
    "profiles",
    "hover"
  ],
  "source": {
    "id": "QoI7QEvAljo",
    "film": "Grammarly Humanizer",
    "creator": "Grammarly",
    "page": "/film/QoI7QEvAljo/",
    "video": "https://www.youtube.com/watch?v=QoI7QEvAljo",
    "startFrame": 921,
    "endFrame": 1070,
    "startSeconds": 30.7,
    "endSeconds": 35.7
  },
  "fps": 30,
  "frames": 150,
  "posterFrame": 90
};
var defaults = {
  voices: ["The Everyday Voice", "The Executive", "The Scholar", "The Precisionist"],
  traits: ["Natural \xB7 Balanced \xB7 Clear", "Formal \xB7 Confident \xB7 Assertive", "Formal \xB7 Precise \xB7 Objective", "Concise \xB7 Efficient \xB7 Crisp"],
  accent: "#0f795e"
};
function draw(ctx, seconds, options = {}) {
  const props = { ...defaults, ...options };
  const f = seconds * component.fps;
  wash(ctx, "#9ccff3", "#9c40d4");
  box(ctx, 0, -8, 474, 380, 4, "#dddeef");
  box(ctx, 0, -8, 463, 380, 4, "#fff");
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, 0, 206, 360);
  ctx.clip();
  ["an update on the", "final furniture to", "", "things that a few more", "would greatly improve", "members spending", "and enhance", "", "\u2014with", "and clean lines\u2014at a", "price.", "", "forward with this"].forEach((s, i) => text(ctx, s, -8, 46 + i * 25, 16, "#dedede"));
  ctx.restore();
  box(ctx, 206, 0, 1, 360, 0, "#eee");
  box(ctx, 217, -19, 197, 42, 7, "#f6f6f6");
  box(ctx, 219, -19, 193, 39, 6, "#fff");
  text(ctx, "\uFF0B   Create my voice", 228, 6, 10, "#3f61a9");
  text(ctx, "Adopt a voice", 218, 45, 8, "#777");
  const y = keys(f, [[0, 226], [8, 95], [24, 100], [31, 158], [55, 161], [70, 222], [94, 222], [106, 276], [149, 281]]);
  props.voices.slice(0, 4).forEach((voice, i) => {
    const top = 58 + i * 61;
    box(ctx, 218, top, 195, 53, 7, "#efefef");
    box(ctx, 219, top + 1, 193, 51, 6, y >= top && y < top + 54 ? "#eaeaea" : "#fff");
    ctx.save();
    ctx.beginPath();
    ctx.arc(244, top + 26, 17, 0, Math.PI * 2);
    ctx.clip();
    portrait(ctx, i, 225, top + 7, 38, 38);
    ctx.restore();
    text(ctx, voice, 271, top + 19, 10, "#161616", "left", 550);
    text(ctx, props.traits[i] || "", 271, top + 34, 8.7, "#686868");
  });
  box(ctx, 428, 20, 27, 280, 8, "#fafafa");
  ["\u2726", "G", "\u271A", "\u25E7", "\u2659", "\u265F", "\u229E", "\u275E", "\u273F", "\u25A6"].forEach((icon, i) => text(ctx, icon, 443, 34 + 28 * i, 14, props.accent, "center", 700));
  pointer(ctx, keys(f, [[0, 355], [9, 323], [145, 324]]), y, 0.95);
}
export {
  component,
  defaults,
  draw
};
