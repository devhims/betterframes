// Orbiting Integration Icons · Draw onto a 640 × 360 logical canvas. Pass local time in seconds.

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

// components/motion/studies/connector-logos.ts
var drawLogo = tileArt(
  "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",
  360,
  36,
  36,
  36
);

// components/motion/scenes/connector-orbit.ts
var component = {
  "id": "connector-orbit",
  "name": "Orbiting Integration Icons",
  "category": "Product UI & Devices",
  "type": "Integration diagram",
  "description": "App icons assemble into a rotating ring around a typed title, then move aside for the next panel.",
  appearance: ["Dark UI", "Diagrammatic"],
  roles: ["Explainer", "Product reveal"],
  motion: ["Orbit", "Rotation"],
  "tags": [
    "ring",
    "orbit",
    "logos",
    "integrations"
  ],
  "source": {
    "id": "FcSzZsEXDFk",
    "film": "Replit Connectors",
    "creator": "Replit",
    "page": "/film/FcSzZsEXDFk/",
    "video": "https://www.youtube.com/watch?v=FcSzZsEXDFk",
    "startFrame": 0,
    "endFrame": 67,
    "startSeconds": 0,
    "endSeconds": 2.72
  },
  "fps": 25,
  "frames": 68,
  "posterFrame": 43
};
var filmServices = ["GitHub", "Spotify", "Outlook", "YouTube", "Google Sheets", "Dropbox", "Linear", "Asana", "Google Docs", "Notion"];
var defaults = { text: "Connectors", prefix: "Introducing", services: [...filmServices], accent: "#ff862e" };
function draw(c, t, options = {}) {
  const p = { ...defaults, ...options }, f = t * 25, leave = ease(f, 57, 68), count = p.services.length;
  wash(c, "#031634", "#021431");
  const scale = keys(f, [[0, 2.15], [5, 1], [57, 1], [67, 0.62]]);
  c.save();
  c.translate(320, 180);
  c.scale(scale, scale);
  const word = p.text.slice(0, Math.round(p.text.length * ease(f, 8, 23)));
  c.font = "500 19px Arial";
  const w = c.measureText(p.prefix + "  ").width, total = w + c.measureText(word).width;
  text(c, p.prefix, -total / 2, 0, 19, "#fff");
  text(c, word, -total / 2 + w, 0, 19, p.accent);
  c.restore();
  if (!count) return;
  const radius = 143 + 85 * leave, rotation = -Math.PI / 2 + 0.011 * (f - 43);
  c.save();
  c.translate(320, 180);
  c.strokeStyle = "#ffd07d";
  c.shadowColor = "#ffb740";
  c.shadowBlur = 3 + 7 * Math.sin(ease(f, 20, 59) * Math.PI);
  c.lineWidth = 1.4;
  c.globalAlpha = (1 - leave) * ease(f, 14, 24);
  c.beginPath();
  c.arc(0, 0, radius, rotation, rotation + 6.2831 * ease(f, 13, 29));
  c.stroke();
  c.restore();
  p.services.forEach((name, i) => {
    const u = ease(f, 5 + i * 0.9, 15 + i * 0.9), angle = rotation + 2 * Math.PI * i / count - (1 - u) * 0.8, dist = radius + 160 * (1 - u);
    c.save();
    c.globalAlpha = u;
    c.translate(320 + Math.cos(angle) * dist, 180 + Math.sin(angle) * dist);
    box(c, -17, -17, 34, 34, 6, "white");
    const at = filmServices.indexOf(name), icon = options.icons?.[name];
    if (icon) c.drawImage(icon, -12, -12, 24, 24);
    else if (at >= 0) drawLogo(c, at, -12, -12, 24, 24);
    else text(c, name.slice(0, 2).toUpperCase(), 0, 0, 12, p.accent, "center", 650);
    c.restore();
  });
}
export {
  component,
  defaults,
  draw
};
