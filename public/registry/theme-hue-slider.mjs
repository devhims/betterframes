// Live Hue Picker · Draw onto a 640 × 360 logical canvas. Pass local time in seconds.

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

// components/motion/studies/theme-leaf.ts
var leaf = tileArt(
  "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",
  210,
  44,
  210,
  44
);

// components/motion/scenes/theme-hue-slider.ts
var component = {
  "id": "theme-hue-slider",
  "name": "Live Hue Picker",
  "category": "Product UI & Devices",
  "type": "Color control",
  "description": "A rainbow hue slider changes the selected headline color on a split-screen design canvas.",
  appearance: ["Light UI", "Bold typography"],
  roles: ["Feature demo", "UI walkthrough"],
  motion: ["Cursor movement", "Color shift"],
  "tags": [
    "color picker",
    "slider",
    "theme",
    "live preview"
  ],
  "source": {
    "id": "oIcP3BOvyeY",
    "film": "Base44",
    "creator": "Base44",
    "page": "/film/oIcP3BOvyeY/",
    "video": "https://www.youtube.com/watch?v=oIcP3BOvyeY",
    "startFrame": 934,
    "endFrame": 983,
    "startSeconds": 37.36,
    "endSeconds": 39.36
  },
  "fps": 25,
  "frames": 50,
  "posterFrame": 33
};
var defaults = { heading: "Learn.", label: "Title", startColor: "#e3ff9c", endColor: "#07491a" };
function draw(ctx, seconds, options = {}) {
  const props = { ...defaults, ...options };
  const f = seconds * component.fps;
  ctx.fillStyle = "#e7e5df";
  ctx.fillRect(0, 0, 640, 360);
  ctx.fillStyle = "#65d77c";
  ctx.fillRect(0, 0, 320, 360);
  ctx.fillStyle = "#fff";
  ctx.fillRect(0, 0, 295, 73);
  leaf(ctx, 0, 0, 0, 280, 59);
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, 108, 294, 165);
  ctx.clip();
  ctx.font = '500 204px "Helvetica Neue", Arial, sans-serif';
  ctx.textAlign = "right";
  ctx.textBaseline = "alphabetic";
  ctx.fillStyle = props.startColor;
  ctx.fillText(props.heading, 283, 246);
  ctx.globalAlpha = ease(f, 21, 33);
  ctx.fillStyle = props.endColor;
  ctx.fillText(props.heading, 283, 246);
  ctx.restore();
  ctx.strokeStyle = "#2855cf";
  ctx.lineWidth = 0.7;
  ctx.strokeRect(-1, 108, 294, 165);
  box(ctx, 270, 87, 24, 14, 2, "#3045dc");
  text(ctx, props.label, 282, 94, 9, "white", "center", 600);
  ctx.fillStyle = "#147638";
  ctx.fillRect(0, 314, 293, 6);
  ctx.fillStyle = "#fff";
  ctx.fillRect(0, 314, 235, 6);
  const expand = ease(f, 0, 5);
  const ramp = ctx.createLinearGradient(359, 0, 599, 0);
  ["#f31b23", "#f4b138", "#efff67", "#3eff90", "#5bf6fc", "#3a48fc", "#9401fe", "#fb0cd5"].forEach((c, i) => ramp.addColorStop(i / 7, c));
  box(ctx, 359, 175, 240 * expand + 0.01, 12, 6, ramp);
  const thumb = keys(f, [[0, 424], [21, 424], [26, 438], [32, 453], [49, 453]]);
  ctx.fillStyle = "#fff";
  ctx.fillRect(thumb - 3, 171, 6, 21);
  pointer(ctx, keys(f, [[0, 267], [9, 267], [14, 316], [20, 424], [23, 424], [32, 453]]), keys(f, [[0, 243], [9, 243], [14, 220], [20, 187], [48, 187]]), 0.94);
}
export {
  component,
  defaults,
  draw
};
