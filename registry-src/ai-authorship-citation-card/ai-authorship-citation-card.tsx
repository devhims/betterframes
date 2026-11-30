"use client";

import { useEffect, useRef } from "react";

export const component = {
  "id": "ai-authorship-citation-card",
  "name": "AI Authorship Citation Card",
  "category": "Data & Proof",
  "type": "Provenance popover",
  "description":
    "Highlighting a passage reveals its AI source, edit counts, elapsed time and a copy control.",
  appearance: ["Light UI", "Restrained"],
  roles: ["Proof point"],
  motion: ["Highlight", "Panel reveal"],
  "tags": [
    "writing",
    "citation",
    "AI",
    "provenance",
    "document",
  ],
  "source": {
    "id": "0FFtZc5tTfM",
    "film": "Grammarly Authorship Report",
    "creator": "Grammarly",
    "page": "/films/0FFtZc5tTfM/",
    "video": "https://www.youtube.com/watch?v=0FFtZc5tTfM",
    "startFrame": 975,
    "endFrame": 1020,
    "startSeconds": 40.625,
    "endSeconds": 42.541666666666664,
  },
  "fps": 24,
  "frames": 46,
  "posterFrame": 27,
};

export const defaults = {
  heading: "AI-generated",
  provider: "Claude",
  publisher: "Anthropic",
  year: "2025",
  url: "https://claude.ai",
  stats: ["21", "3", "0 h 5 m"],
  accent: "#63419b",
  passage:
    "Ray Bradbury in Dandelion Wine uses ice cream as the center of an interaction between two people of vastly different ages. The unusual flavor Bill orders is a kind of proof that he inhabits the world with a particular quality of attention that Helen Loomis has been waiting, for most of a century, to encounter. Where Proust’s narrator is ambushed by the past through taste, Bradbury’s characters are ambushed by each other: two people from irreconcilable moments in time, made briefly contemporaneous by what they chose to eat and how they chose to eat it.",
};
function wrap(ctx: CanvasRenderingContext2D, words: string, limit: number) {
  const lines = [""];
  for (const word of words.split(/\s+/)) {
    const i = lines.length - 1;
    const next = (lines[i] + " " + word).trim();
    if (lines[i] && ctx.measureText(next).width > limit) lines.push(word);
    else lines[i] = next;
  }
  return lines;
}
export function draw(
  ctx: CanvasRenderingContext2D,
  seconds: number,
  options: Partial<typeof defaults> = {},
) {
  const p = { ...defaults, ...options }, f = seconds * 24;
  ctx.fillStyle = "#e9e0f4";
  ctx.fillRect(0, 0, 640, 360);
  for (let x = 0; x < 640; x += 12) line(ctx, x, 0, x, 360, "#dcd1e8", .55);
  for (let y = 0; y < 360; y += 12) line(ctx, 0, y, 640, y, "#dcd1e8", .55);
  box(ctx, 43, 43, 554, 426, 6, "#f6f5fa");
  ctx.font = "11px Arial";
  const copy = wrap(ctx, p.passage, 457);
  const on = ease(f, 10, 13) * (1 - ease(f, 42, 45));
  copy.slice(0, 7).forEach((row, i) => {
    if (i < 2 && on > 0) {
      ctx.save();
      ctx.globalAlpha = .52 * on;
      ctx.fillStyle = i === 0 ? "#d2b1e9" : "#9bdccb";
      ctx.fillRect(74, 80 + i * 16, Math.min(470, ctx.measureText(row).width), 14);
      ctx.restore();
    }
    text(ctx, row, 74, 87 + i * 16, 11, "#222");
    if (i < 3) text(ctx, i === 1 ? "♧  ✧" : "♧", 549, 87 + i * 16, 9, "#9e96b0");
  });
  const second = [
    "“Young man,” she said to Bill Forrester, “you are a person of taste and imagination. Also, you",
    "have the will power of ten men; otherwise you would not dare wander away from the common",
    "flavors, listed on the menu and order, straight off and to hell with the world, an unheard-of",
    "thing as lime-vanilla ice.”",
    "He bowed his head solemnly to her.",
    "“Come sit with me, both of you,” she said.",
  ];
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
    text(ctx, "✧", 293, 100, 18, p.accent);
    text(ctx, p.heading, 316, 100, 15, "#141414", "left", 650);
    text(ctx, "⚐    ×", 555, 100, 14, "#545454");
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
    text(
      ctx,
      p.publisher + ". (" + p.year + "). " + p.provider + ". " + p.url,
      302,
      260,
      13,
      "#222",
    );
    box(ctx, 290, 283, 136, 32, 9, "#ddd");
    box(ctx, 291, 284, 134, 30, 8, "#fff");
    text(ctx, "▢  Copy reference", 303, 300, 13, "#222");
    text(ctx, "✎  Edit", 446, 300, 13, "#222");
    ctx.restore();
  }
  pointer(
    ctx,
    keys(f, [[0, 240], [12, 277], [20, 324], [45, 326]]),
    keys(f, [[0, 113], [11, 98], [20, 115], [45, 116]]),
    .53,
  );
}

export const { fps, frames } = component;

export type AiAuthorshipCitationCardProps = NonNullable<Parameters<typeof draw>[2]> & {
  frame?: number;
  className?: string;
};

export default function AiAuthorshipCitationCard(
  { frame = 0, className, ...options }: AiAuthorshipCitationCardProps,
) {
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const ctx = canvas.current?.getContext("2d");
    if (!ctx) return;
    function paint(context: CanvasRenderingContext2D) {
      context.save();
      try {
        context.scale(context.canvas.width / 640, context.canvas.height / 360);
        context.clearRect(0, 0, 640, 360);
        draw(context, frame / fps, { ...defaults, ...options });
      } finally {
        context.restore();
      }
    }
    paint(ctx);
  }, [frame, options]);

  return (
    <canvas
      ref={canvas}
      width={1280}
      height={720}
      className={className}
      style={{ display: "block", width: "100%", height: "auto" }}
      aria-label={"AI Authorship Citation Card"}
    />
  );
}

function box(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  height: number,
  radius: number,
  color: CanvasRenderingContext2D["fillStyle"],
) {
  ctx.beginPath();
  ctx.roundRect(x, y, width, height, radius);
  ctx.fillStyle = color;
  ctx.fill();
}

function ease(t: number, a: number, b: number) {
  const p = Math.max(0, Math.min(1, (t - a) / (b - a)));
  return p * p * (3 - 2 * p);
}

function keys(t: number, stops: number[][]) {
  for (let i = 1; i < stops.length; i++) {
    const [b, y] = stops[i];
    if (t <= b) {
      const [a, x] = stops[i - 1];
      return x + (y - x) * ease(t, a, b);
    }
  }
  return stops[stops.length - 1][1];
}

function line(
  c: CanvasRenderingContext2D,
  x: number,
  y: number,
  xx: number,
  yy: number,
  color: string,
  width = 1,
) {
  c.beginPath();
  c.moveTo(x, y);
  c.lineTo(xx, yy);
  c.strokeStyle = color;
  c.lineWidth = width;
  c.stroke();
}

function pointer(c: CanvasRenderingContext2D, x: number, y: number, k = 1) {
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

function text(
  c: CanvasRenderingContext2D,
  str: string,
  x: number,
  y: number,
  size: number,
  color: string,
  align: CanvasTextAlign = "left",
  weight = 400,
  family = "Arial",
) {
  c.font = weight + " " + size + "px " + family;
  c.fillStyle = color;
  c.textAlign = align;
  c.textBaseline = "middle";
  c.fillText(str, x, y);
}
