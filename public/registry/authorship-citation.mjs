// AI Authorship Citation Card · Draw onto a 640 × 360 logical canvas. Pass local time in seconds.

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
function line(c, x, y, xx, yy, color, width = 1) {
  c.beginPath();
  c.moveTo(x, y);
  c.lineTo(xx, yy);
  c.strokeStyle = color;
  c.lineWidth = width;
  c.stroke();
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

// components/motion/scenes/authorship-citation.ts
var component = {
  "id": "authorship-citation",
  "name": "AI Authorship Citation Card",
  "category": "Data & Proof",
  "type": "Provenance popover",
  "description": "Highlighting a passage reveals its AI source, edit counts, elapsed time and a copy control.",
  appearance: ["Light UI", "Restrained"],
  roles: ["Proof point"],
  motion: ["Highlight", "Panel reveal"],
  "tags": [
    "writing",
    "citation",
    "AI",
    "provenance",
    "document"
  ],
  "source": {
    "id": "0FFtZc5tTfM",
    "film": "Grammarly Authorship Report",
    "creator": "Grammarly",
    "page": "/film/0FFtZc5tTfM/",
    "video": "https://www.youtube.com/watch?v=0FFtZc5tTfM",
    "startFrame": 975,
    "endFrame": 1020,
    "startSeconds": 40.625,
    "endSeconds": 42.541666666666664
  },
  "fps": 24,
  "frames": 46,
  "posterFrame": 27
};
var defaults = {
  heading: "AI-generated",
  provider: "Claude",
  publisher: "Anthropic",
  year: "2025",
  url: "https://claude.ai",
  stats: ["21", "3", "0 h 5 m"],
  accent: "#63419b",
  passage: "Ray Bradbury in Dandelion Wine uses ice cream as the center of an interaction between two people of vastly different ages. The unusual flavor Bill orders is a kind of proof that he inhabits the world with a particular quality of attention that Helen Loomis has been waiting, for most of a century, to encounter. Where Proust\u2019s narrator is ambushed by the past through taste, Bradbury\u2019s characters are ambushed by each other: two people from irreconcilable moments in time, made briefly contemporaneous by what they chose to eat and how they chose to eat it."
};
function wrap(ctx, words, limit) {
  const lines = [""];
  for (const word of words.split(/\s+/)) {
    const i = lines.length - 1;
    const next = (lines[i] + " " + word).trim();
    if (lines[i] && ctx.measureText(next).width > limit) lines.push(word);
    else lines[i] = next;
  }
  return lines;
}
function draw(ctx, seconds, options = {}) {
  const p = { ...defaults, ...options }, f = seconds * 24;
  ctx.fillStyle = "#e9e0f4";
  ctx.fillRect(0, 0, 640, 360);
  for (let x = 0; x < 640; x += 12) line(ctx, x, 0, x, 360, "#dcd1e8", 0.55);
  for (let y = 0; y < 360; y += 12) line(ctx, 0, y, 640, y, "#dcd1e8", 0.55);
  box(ctx, 43, 43, 554, 426, 6, "#f6f5fa");
  ctx.font = "11px Arial";
  const copy = wrap(ctx, p.passage, 457);
  const on = ease(f, 10, 13) * (1 - ease(f, 42, 45));
  copy.slice(0, 7).forEach((row, i) => {
    if (i < 2 && on > 0) {
      ctx.save();
      ctx.globalAlpha = 0.52 * on;
      ctx.fillStyle = i === 0 ? "#d2b1e9" : "#9bdccb";
      ctx.fillRect(74, 80 + i * 16, Math.min(470, ctx.measureText(row).width), 14);
      ctx.restore();
    }
    text(ctx, row, 74, 87 + i * 16, 11, "#222");
    if (i < 3) text(ctx, i === 1 ? "\u2667  \u2727" : "\u2667", 549, 87 + i * 16, 9, "#9e96b0");
  });
  const second = ["\u201CYoung man,\u201D she said to Bill Forrester, \u201Cyou are a person of taste and imagination. Also, you", "have the will power of ten men; otherwise you would not dare wander away from the common", "flavors, listed on the menu and order, straight off and to hell with the world, an unheard-of", "thing as lime-vanilla ice.\u201D", "He bowed his head solemnly to her.", "\u201CCome sit with me, both of you,\u201D she said."];
  second.forEach((row, i) => text(ctx, row, 74, 217 + i * 17, 11, "#555"));
  const fade = ctx.createLinearGradient(0, 235, 0, 359);
  fade.addColorStop(0, "#f6f5fa00");
  fade.addColorStop(1, "#f6f5faff");
  ctx.fillStyle = fade;
  ctx.fillRect(43, 235, 554, 125);
  if (on > 0) {
    ctx.save();
    ctx.globalAlpha = on;
    ctx.translate(8 * (1 - on), 0);
    ctx.shadowBlur = 9;
    ctx.shadowColor = "#30253630";
    box(ctx, 275, 79, 339, 250, 6, "#fff");
    ctx.shadowBlur = 0;
    ctx.fillStyle = p.accent;
    ctx.fillRect(275, 83, 4, 242);
    text(ctx, "\u2727", 293, 100, 18, p.accent);
    text(ctx, p.heading, 316, 100, 15, "#141414", "left", 650);
    text(ctx, "\u2690    \xD7", 555, 100, 14, "#545454");
    text(ctx, "The user generated this text with an AI tool and", 290, 129, 13, "#171717");
    text(ctx, "pasted it into the doc.", 290, 149, 13, "#171717");
    ["Words added", "Words changed", "Time spent"].forEach((label, i) => {
      const x = 290 + i * 105;
      text(ctx, label, x, 178, 10, "#555");
      text(ctx, p.stats[i] || "", x, 197, 13, "#191919", "left", 650);
    });
    text(ctx, p.provider, 290, 225, 13, p.accent, "left", 600);
    text(ctx, p.url, 297 + ctx.measureText(p.provider).width, 225, 11, "#565656");
    box(ctx, 290, 242, 308, 34, 7, "#949494");
    box(ctx, 291, 243, 306, 32, 6, "#f4f4f4");
    text(ctx, p.publisher + ". (" + p.year + "). " + p.provider + ". " + p.url, 302, 260, 13, "#222");
    box(ctx, 290, 283, 136, 32, 9, "#ddd");
    box(ctx, 291, 284, 134, 30, 8, "#fff");
    text(ctx, "\u25A2  Copy reference", 303, 300, 13, "#222");
    text(ctx, "\u270E  Edit", 446, 300, 13, "#222");
    ctx.restore();
  }
  pointer(ctx, keys(f, [[0, 240], [12, 277], [20, 324], [45, 326]]), keys(f, [[0, 113], [11, 98], [20, 115], [45, 116]]), 0.53);
}
export {
  component,
  defaults,
  draw
};
