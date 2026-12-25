"use client";

import { useEffect, useRef } from "react";

export const component = {
  "id": "writing-tone-selector",
  "name": "Writing Tone Selector",
  "category": "Product UI & Devices",
  "type": "Editing sidebar",
  "description":
    "The camera moves into an editor toolbar as a click opens the paraphrasing panel and selects a writing style.",
  appearance: ["Light UI", "Dark UI"],
  roles: ["UI walkthrough"],
  motion: ["Camera zoom", "Cursor movement"],
  "tags": [
    "writing",
    "toolbar",
    "sidebar",
    "zoom",
    "selection",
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
    "endSeconds": 28.166666666666668,
  },
  "fps": 30.0,
  "frames": 169,
  "posterFrame": 148,
};
export const defaults = {
  heading: "Paraphraser",
  styles: ["Academic", "Authentic", "Professional", "Streamlined", "Creative", "Simple"],
  document: "Solstice Inc. Annual Shareholder Mtg Notes",
  accent: "#15715d",
};
// Keep empty lists and labels. Missing values and partial color edits use the sample value.
function resolveEdits(options: Partial<typeof defaults>) {
  const color = options?.accent;
  return {
    heading: typeof options?.heading === "string" ? options.heading : defaults.heading,
    styles: Array.isArray(options?.styles) ? options.styles.filter(item => typeof item === "string") : defaults.styles,
    document: typeof options?.document === "string" ? options.document : defaults.document,
    accent: typeof color === "string" && (color.startsWith("#")
      ? /^#(?:[\da-f]{3,4}|[\da-f]{6}|[\da-f]{8})$/i.test(color)
      : globalThis.CSS?.supports("color", color)) ? color : defaults.accent,
  };
}

export function draw(
  c: CanvasRenderingContext2D,
  t: number,
  options: Partial<typeof defaults> & { selectedStyle?: string } = {},
) {
  const p = resolveEdits(options),
    f = (Number.isFinite(t) ? t : 0) * 30,
    open = ease(f, 68, 94),
    pull = ease(f, 83, 121);
  wash(c, "#a9ceef", "#9d54dc");
  const right = 422 + 99 * pull, rail = right - 38, top = -380 + 387 * pull;
  box(c, -265, top, right + 265, 870, 10, "#fafbf9");
  const panel = 207 * open;
  c.save();
  c.beginPath();
  c.rect(0, 0, rail - panel, 360);
  c.clip();
  fit(c, p.document, -130, 40, 22, 540, "#27282a", "left", 700);
  const notes = [
    "Marketing",
    "Q4: What’s coming up? Any quick update on past",
    "wins, new team members, and milestones.",
    "Product",
    "How did the launch go?",
    "What are the next steps?",
  ];
  notes.forEach((v, i) =>
    text(c, v, -105, 83 + i * 48, 17, "#38393a", "left", i === 0 || i === 3 ? 650 : 400)
  );
  c.restore();
  box(c, rail - panel, 0, panel + 7, 360, 0, "#fff");
  c.save();
  c.beginPath();
  c.rect(rail - panel, 0, panel, 360);
  c.clip();
  const x = rail - panel + 16, dy = 50 - 73 * ease(f, 122, 161);
  text(c, "▧", x, dy, 18, p.accent);
  text(c, p.heading, x, dy + 27, 13, "#121818", "left", 650);
  [
    "Your writing style can change as you",
    "rewrite. Use the list below to adapt",
    "your sentences to a specific situation.",
  ].forEach((v, i) => text(c, v, x, dy + 52 + i * 11, 8, "#444"));
  const styles = p.styles.slice(0, 7);
  const requested = styles.indexOf(options?.selectedStyle ?? '');
  const selected = requested >= 0 ? requested : Math.min(2, styles.length - 1);
  text(c, "Change writing style", x, dy + 101, 9, "#616563");
  styles.forEach((v, i) => {
    const y = dy + 118 + i * 29;
    box(c, x - 3, y - 9, 168, 24, 3, i === selected && f > 135 ? "#e8e9e8" : "#fafafa");
    text(c, v, x + 4, y + 3, 9, "#222", "left", 550);
  });
  c.restore();
  const iconY = 59 + 18 * pull;
  ["◉", "⌕", "✉", "♙", "▧", "❞", "◈"].forEach((v, i) => {
    const y = iconY + i * 34;
    if (i === 4 && f > 45) box(c, rail + 3, y - 12, 22, 24, 5, "#d5efdf");
    text(c, v, rail + 14, y, 20, p.accent, "center", 650);
  });
  const pointerX = keys(f, [[0, 515], [45, rail + 20], [62, rail + 14], [102, rail - 86], [
    142,
    rail - 94,
  ]]);
  const gestureY = keys(f, [[0, 308], [49, iconY + 140], [112, 188], [145, 185]]);
  const rowY = dy + 118 + selected * 29 + 3;
  const followRow = selected >= 0 && (styles.length < 3 || options?.selectedStyle !== undefined);
  const pointerY = gestureY + (followRow ? ease(f, 102, 135) * (rowY - gestureY) : 0);
  pointer(c, pointerX, pointerY, .67);
}

export const { fps, frames } = component;

export type WritingToneSelectorProps = NonNullable<Parameters<typeof draw>[2]> & {
  frame?: number;
  className?: string;
};

export default function WritingToneSelector({ frame = 0, className, ...options }: WritingToneSelectorProps) {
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
      aria-label={"Writing Tone Selector"}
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

function wash(c: CanvasRenderingContext2D, a: string, b: string) {
  const g = c.createLinearGradient(0, 0, 0, 360);
  g.addColorStop(0, a);
  g.addColorStop(1, b);
  c.fillStyle = g;
  c.fillRect(0, 0, 640, 360);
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

function fit(
  c: CanvasRenderingContext2D,
  str: string,
  x: number,
  y: number,
  size: number,
  width: number,
  color: string,
  align: CanvasTextAlign = "left",
  weight = 400,
  family = "Arial",
) {
  c.font = weight + " " + size + "px " + family;
  const factor = Math.min(1, width / Math.max(1, c.measureText(str).width));
  text(c, str, x, y, size * factor, color, align, weight, family);
}
