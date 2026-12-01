"use client";

import { useEffect, useRef } from "react";

export const component = {
  "id": "scrolling-data-ruler",
  "name": "Scrolling Data Ruler",
  "category": "Data & Proof",
  "type": "Scrolling labels",
  "description":
    "Record names and tick marks accelerate past a fixed reading point on a horizontal scale.",
  appearance: ["Minimal", "Monochrome"],
  roles: ["Explainer"],
  motion: ["Slide"],
  "tags": [
    "records",
    "ruler",
    "scroll",
    "labels",
  ],
  "source": {
    "id": "HSVVMgExV9U",
    "film": "Ask Attio",
    "creator": "Attio",
    "page": "/films/HSVVMgExV9U/",
    "video": "https://www.youtube.com/watch?v=HSVVMgExV9U",
    "startFrame": 714,
    "endFrame": 849,
    "startSeconds": 23.823800000000002,
    "endSeconds": 28.361666666666668,
  },
  "fps": 29.97002997002997,
  "frames": 136,
  "posterFrame": 88,
};
export const defaults = {
  prefix: "and every",
  records: [
    "User record",
    "Stripe payment",
    "Posthog event",
    "Company record",
    "Polytomic data",
    "Deal",
    "Hightouch data",
    "Workspace",
    "Conversation",
    "Transaction",
  ],
  ink: "#101211",
};
export function draw(
  c: CanvasRenderingContext2D,
  t: number,
  options: Partial<typeof defaults> = {},
) {
  const p = { ...defaults, ...options }, f = t * component.fps;
  wash(c, "#fafafa", "#fafafa");
  const distance = keys(f, [[0, 0], [17, 0], [35, 153], [52, 319], [69, 700], [88, 937], [
    105,
    1960,
  ], [130, 2720]]);
  const start = 320 - distance, center = 178;
  for (let i = -28; i < 55; i++) {
    const x = start + 21 * i;
    line(c, x, 211, x, 211 + (i % 5 === 0 ? 14 : 7), i % 5 === 0 ? "#d7d8d8" : "#eeeeef", .7);
  }
  text(c, p.prefix, start, center, 24, p.ink, "center", 500);
  p.records.forEach((s, i) => {
    const x = start + 252 * (i + 1);
    if (x < -130 || x > 770) return;
    text(c, s, x, center, 24, p.ink, "center", 500);
    line(c, x, 209, x, 229, p.ink, 1.5);
  });
}

export const { fps, frames } = component;

export type ScrollingDataRulerProps = NonNullable<Parameters<typeof draw>[2]> & {
  frame?: number;
  className?: string;
};

export default function ScrollingDataRuler({ frame = 0, className, ...options }: ScrollingDataRulerProps) {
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
      aria-label={"Scrolling Data Ruler"}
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

function wash(c: CanvasRenderingContext2D, a: string, b: string) {
  const g = c.createLinearGradient(0, 0, 0, 360);
  g.addColorStop(0, a);
  g.addColorStop(1, b);
  c.fillStyle = g;
  c.fillRect(0, 0, 640, 360);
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
