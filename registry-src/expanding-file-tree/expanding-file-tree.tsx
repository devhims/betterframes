"use client";

import { useEffect, useRef } from "react";

export const component = {
  "id": "expanding-file-tree",
  "name": "Expanding File Tree",
  "category": "Product UI & Devices",
  "type": "File navigation",
  "description":
    "Nested project folders open level by level as the file tree scrolls to the active route.",
  appearance: ["Minimal", "Light UI"],
  roles: ["UI walkthrough"],
  motion: ["Expand", "Scroll"],
  "tags": [
    "code",
    "tree",
    "expand",
    "files",
    "indent",
  ],
  "source": {
    "id": "FXLmWojBELE",
    "film": "Build it your way with Base44",
    "creator": "Base44",
    "page": "/films/FXLmWojBELE/",
    "video": "https://www.youtube.com/watch?v=FXLmWojBELE",
    "startFrame": 249,
    "endFrame": 287,
    "startSeconds": 9.96,
    "endSeconds": 11.52,
  },
  "fps": 25,
  "frames": 39,
  "posterFrame": 34,
};

export const defaults = {
  heading: "Code Files",
  files: [
    "Dashboard",
    "MyRentals",
    "Components",
    "BikeFilters",
    "RouteCard",
    "RouteBuilder",
    "Route Planning",
  ],
  ink: "#24221e",
};

function fileIcon(ctx: CanvasRenderingContext2D, x: number, y: number, color: string) {
  ctx.save();
  ctx.translate(x, y);
  ctx.strokeStyle = color;
  ctx.lineWidth = 1.6;
  const icon = new Path2D(
    "M1 12 V1 Q1 0 2 0 H10 L15 5 V18 H9 M10 0 V5 H15 M3 12 L0 15 L3 18 M5 12 L8 15 L5 18",
  );
  ctx.stroke(icon);
  ctx.restore();
}

// Keep empty lists and labels. Missing values and partial color edits use the sample value.
function resolveEdits(options: Partial<typeof defaults>) {
  const color = options?.ink;
  return {
    heading: typeof options?.heading === "string" ? options.heading : defaults.heading,
    files: Array.isArray(options?.files) ? options.files.filter(item => typeof item === "string") : defaults.files,
    ink: typeof color === "string" && (color.startsWith("#")
      ? /^#(?:[\da-f]{3,4}|[\da-f]{6}|[\da-f]{8})$/i.test(color)
      : globalThis.CSS?.supports("color", color)) ? color : defaults.ink,
  };
}

export function draw(
  ctx: CanvasRenderingContext2D,
  seconds: number,
  options: Partial<typeof defaults> = {},
) {
  const props = resolveEdits(options);
  const f = (Number.isFinite(seconds) ? seconds : 0) * component.fps;
  ctx.fillStyle = "#eae7e0";
  ctx.fillRect(0, 0, 640, 360);

  const xs = [37, 117, 117, 203, 274, 274, 274, 402];
  const times = [-3, -1, 4, 7, 12, 15, 18, 23];
  const names = [props.heading, ...props.files.slice(0, 7)];
  const lastRow = names.length - 1;
  const top = Math.max(keys(f, [[0, 119], [4, 111], [9, 85], [18, 62], [23, 55], [29, 47], [38, 47]]), Math.min(119, 306 - lastRow * 37));
  [[0, 0, 1], [1, 2, 3], [3, 3, 4], [4, 6, 7]].forEach(([depth, start, end]) => {
    if (start >= lastRow) return;
    const x = xs[depth] + 6;
    const revealStart = times[Math.min(end, lastRow)];
    const bottom = end * 37 + 110 * ease(f, revealStart, revealStart + 8);
    // The full shot carries its guides offscreen. A shorter tree ends at its last file.
    const guideEnd = lastRow === xs.length - 1 ? bottom : Math.min(bottom, lastRow * 37);
    line(ctx, x, top + start * 37 + 15, x, top + guideEnd, '#dedbd5', 1);
  });
  names.forEach((name, i) => {
    const appear = ease(f, times[i], times[i] + 3);
    if (!appear) return;
    const y = top + i * 37;
    const x = xs[i] - 5 * (1 - appear);
    const isFolder = i === 0 || (i === 3 && i < lastRow);
    const color = i === 0 || i === lastRow ? props.ink : "#b3b0a9";
    ctx.save();
    ctx.globalAlpha = appear;
    if (isFolder) {
      ctx.save();
      ctx.translate(x + 6, y);
      ctx.rotate(-Math.PI / 2 * (1 - ease(f, times[i] + 1, times[i] + 7)));
      line(ctx, -6, -3, 0, 3, "#adaaa3", 1.8);
      line(ctx, 0, 3, 6, -3, "#adaaa3", 1.8);
      ctx.restore();
    } else fileIcon(ctx, x, y - 8, color);
    text(
      ctx,
      name,
      x + (isFolder ? 16 : 25),
      y + 1,
      26,
      color,
      "left",
      450,
      "Helvetica Neue, Arial",
    );
    ctx.restore();
  });
}

export const { fps, frames } = component;

export type ExpandingFileTreeProps = NonNullable<Parameters<typeof draw>[2]> & {
  frame?: number;
  className?: string;
};

export default function ExpandingFileTree(
  { frame = 0, className, ...options }: ExpandingFileTreeProps,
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
      aria-label={"Expanding File Tree"}
    />
  );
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
