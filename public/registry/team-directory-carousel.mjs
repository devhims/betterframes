// Team Directory Carousel · Draw onto a 640 × 360 logical canvas. Pass local time in seconds.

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
function line(c, x, y, xx, yy, color, width = 1) {
  c.beginPath();
  c.moveTo(x, y);
  c.lineTo(xx, yy);
  c.strokeStyle = color;
  c.lineWidth = width;
  c.stroke();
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
function fit(c, str, x, y, size, width, color, align = "left", weight = 400, family = "Arial") {
  c.font = weight + " " + size + "px " + family;
  const factor = Math.min(1, width / Math.max(1, c.measureText(str).width));
  text(c, str, x, y, size * factor, color, align, weight, family);
}

// motion/shared/tile-art.ts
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

// motion/shared/people-portraits.ts
var drawPortrait = tileArt(
  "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zsrFwrGuqqOjj11dj8Kqh8LlzMPIrHBWf56ZlKGhmXFxteH8Eydra1CY6LJSZmlpcbjZoDQ6PVKy6Lg7FihIqL66ura8xM7i0cKjj4eEo7yPW1VCQlpaKCgiIioiJjAwMDAwMi8xbtL71dn7i42RpaSkpKSdnKe7xdfi3N3n28/n8ciOeXl5YoRihIybj4mHhISHprCuo6qqo5ubm4+PsNHj6urj4+PQr5WQnJ2RkZGcnKeUIoGhmaGAOG2yuJaStMnT2ejp8/X09vb29vbe2Ob2+fnv5NbPy8W8sLDCxMTCqoZdjqOMrNzbur/PvnBCb5mhobe1oaG51eHhEydra2uy+LROT2ZtbXLH2biSlrjg0mkcNigonr+6trq8xc7OxcXCo4RijK6qhFtCVm9aKCgoKiomJjAwMDAvLyUxS7Po+PX4i42QpaWlpaWcjZy7yNrj3Nzl283k+s2beWBgeYaGiZujm4+Pj5uqvMKum4+jrqqjo5ubsNDi6urj4+PQrZWNjY2NkaScnJ+MKpm5obWBOGqzwbOguNPV4Onz9PT09vb29vTm4Oz5+fnx59vWy8XCsbHCxc7OxKqEYoamzu7dw7q+qF5Cb5m1ubm5ucnh4dnVAyFna2mY05lST2ltam1yuNLS09KyaRwuUC4omMm/trzCxcTCscLCo4RghpubhFtVXm9ZKCgqKioxJjAwMDAvJR0pM5LV+PvglI2NpaWlpaWQjau9y9zj19rr28zk+tushXl5hImOo6OPj4ybo6qurpuJhISHm6qqqqOisM7i6urj4+rivZWVjZCkpJGcnKmMJpe5wcGZTnG4x7i0x9ng6PP09PT09vb29PT07PT5+fnx59vWzsrEwsLCxMrR0LBgQobO8PDkz7+of1pvl6G1ubm50uHz4dXZAxxlaWZtgW1kZGlmZmhRaJKXkm0qIkhQSC4gf8bGurrF0dDFsa6jh4muwqqHYFtbd1osICgqKiozJi8vLy8lMiMkJWXA9f7Ai5WNpKWlpZ2KkLvFzt3j19vn28zf+uS2iXmEhoyjqpuHhoSEjpuMYF1iYoSHjqOqo4+PsM7i6u7l4+rjvZWVnaWlpJCNnK2UEnK1ydKhcZbBx7Syx+Do6fP09PT09Pb29PT5+Pb29vfx69/XzsrEwry8wsTFwoZCW8Lw+u7f1Mm2npehs7W1ubnB4eHh1dPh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",
  216,
  72,
  72,
  72
);

// motion/scenes/team-directory-carousel.ts
var component = {
  "id": "team-directory-carousel",
  "name": "Team Directory Carousel",
  "category": "Galleries & Layouts",
  "type": "Profile carousel",
  "description": "Profile cards advance along a horizontal organization chart. The active card opens to show its banner and contact controls.",
  appearance: ["Light UI", "Restrained"],
  roles: ["UI walkthrough"],
  motion: ["Slide", "Expand"],
  "tags": [
    "people",
    "profile",
    "carousel",
    "directory"
  ],
  "source": {
    "id": "cspJ0VzQwFw",
    "film": "Dropbox Dash",
    "creator": "Dropbox",
    "page": "/films/cspJ0VzQwFw/",
    "video": "https://www.youtube.com/watch?v=cspJ0VzQwFw",
    "startFrame": 753,
    "endFrame": 812,
    "startSeconds": 31.375,
    "endSeconds": 33.875
  },
  "fps": 24,
  "frames": 60,
  "posterFrame": 37
};
var defaults = { names: ["Mariah Casey", "Bethany Frazier", "Robert Standen"], roles: ["Digital Marketing Specialist", "Senior Director, Brand Marketing", "VP of Marketing"], accent: "#b8a0e1" };
function resolveEdits(options) {
  const color = options?.accent;
  return {
    names: Array.isArray(options?.names) ? options.names.filter((item) => typeof item === "string") : defaults.names,
    roles: Array.isArray(options?.roles) ? options.roles.filter((item) => typeof item === "string") : defaults.roles,
    accent: typeof color === "string" && (color.startsWith("#") ? /^#(?:[\da-f]{3,4}|[\da-f]{6}|[\da-f]{8})$/i.test(color) : globalThis.CSS?.supports("color", color)) ? color : defaults.accent
  };
}
function draw(c, t, options = {}) {
  const p = resolveEdits(options), f = (Number.isFinite(t) ? t : 0) * 24, zoom = 1 + 0.11 * ease(f, 37, 53);
  const travel = keys(f, [[0, 0], [7, 0], [17, 1], [24, 1], [33, 2], [59, 2]]);
  const index = Math.min(travel, Math.max(0, p.names.length - 1));
  wash(c, "#fff", "#f2f6fc");
  c.save();
  c.translate(320, 180);
  c.scale(zoom, zoom);
  line(c, -420, 0, 420, 0, "#e3e6ea", 1.1);
  p.names.forEach((name, i) => {
    const x = (i - index) * 219, focus = 1 - ease(Math.abs(i - index), 0, 0.94), w = 104 + 54 * focus, h = 99 + 105 * focus, left = x - w / 2, y = -h / 2;
    c.save();
    c.globalAlpha = (0.42 + 0.58 * focus) * (focus > 0.05 ? 1 : 1 - ease(f, 26, 35));
    c.shadowBlur = 7 * focus;
    c.shadowColor = "#85879948";
    c.shadowOffsetY = 3;
    box(c, left, y, w, h, 6, "white");
    c.shadowBlur = c.shadowOffsetY = 0;
    c.save();
    c.beginPath();
    c.roundRect(left, y, w, h, 5);
    c.clip();
    if (focus > 0.05) {
      box(c, left, y, w, 44 * focus, 0, p.accent);
      for (let j = 0; j < 5; j++) {
        c.beginPath();
        c.arc(left + j * 45, y + 4 + 12 * (j % 2), 14, 0, Math.PI * 2);
        c.fillStyle = j % 2 ? "#e3d4f0" : "#c7b4dd";
        c.fill();
      }
    }
    c.restore();
    const cx = x - 40 * focus, cy = y + 24 + 22 * focus;
    const r = 16 + 14 * focus;
    c.save();
    c.beginPath();
    c.arc(cx, cy, r, 0, 2 * Math.PI);
    c.clip();
    drawPortrait(c, i % 3, cx - r, cy - r, 2 * r, 2 * r);
    c.restore();
    const align = focus > 0.5 ? "left" : "center", tx = align === "left" ? left + 12 : x;
    fit(c, name, tx, cy + 40, 12, w - 19, "#171b20", align, 650);
    fit(c, p.roles[i % Math.max(1, p.roles.length)] || "", tx, cy + 56, 8.5, w - 18, "#60646b", align);
    if (focus > 0.3) {
      c.globalAlpha = focus;
      line(c, left + 10, cy + 67, left + w - 10, cy + 67, "#e3e5e6");
      text(c, "\u2709  Send message      \u25A6    \u22EF", left + 12, cy + 88, 9, "#30333a");
      text(c, "\u2316  Location        \u25F7  Local time", left + 12, cy + 116, 8, "#73767a");
    }
    c.restore();
  });
  c.restore();
  text(c, options?.caption ?? "Coming soon", 320, 342, 7, "#727785", "center");
}
export {
  component,
  defaults,
  draw
};
