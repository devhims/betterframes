"use client";

import { useEffect, useRef } from "react";

export const component = {
  "id": "task-card-conveyor",
  "name": "Task Card Conveyor",
  "category": "Agents & Prompts",
  "type": "Task Queue",
  "description":
    "Paper task cards travel along a roller belt, picking up speed before they leave the frame.",
  appearance: ["Diagrammatic", "Minimal"],
  roles: ["Explainer"],
  motion: ["Slide"],
  "tags": [
    "tasks",
    "queue",
    "conveyor",
    "automation",
    "checklist",
  ],
  "source": {
    "id": "yrEic418kjg",
    "film": "Notion Custom Agents",
    "creator": "Notion",
    "page": "/films/yrEic418kjg/",
    "video": "https://www.youtube.com/watch?v=yrEic418kjg",
    "startFrame": 0,
    "endFrame": 230,
    "startSeconds": 0.0,
    "endSeconds": 7.7,
  },
  "fps": 30,
  "frames": 231,
  "posterFrame": 135,
};

export const defaults = {
  tasks: [
    "Compile latest metrics snapshot for leadership",
    "Draft and send weekly team update",
    "Update task tracker with scope and decisions",
    "Log new product requests and add context",
    "Collect links and assets for current brief",
  ],
  ink: "#0e0e0d",
};

function taskSlip(
  ctx: CanvasRenderingContext2D,
  label: string,
  x: number,
  y: number,
  tilt: number,
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(tilt);
  ctx.shadowColor = "#20202012";
  ctx.shadowBlur = 4;
  box(ctx, 0, -47, 190, 44, 8, "#fff");
  ctx.shadowBlur = 0;
  ctx.strokeStyle = "#111";
  ctx.lineWidth = 1.3;
  ctx.strokeRect(11, -35, 8, 8);
  const words = label.split(/\s+/);
  ctx.font = "14px Arial";
  const lines = [""];
  for (const word of words) {
    const last = lines.length - 1;
    if (lines[last] && ctx.measureText(lines[last] + " " + word).width > 148) lines.push(word);
    else lines[last] += (lines[last] ? " " : "") + word;
  }
  lines.slice(0, 2).forEach((row, i) =>
    text(ctx, row, 28, -31 + i * 15, 14, "#121211", "left", 500)
  );
  ctx.restore();
}
export function draw(
  ctx: CanvasRenderingContext2D,
  seconds: number,
  options: Partial<typeof defaults> = {},
) {
  const p = { ...defaults, ...options }, f = seconds * 30;
  ctx.fillStyle = "#f7f7f3";
  ctx.fillRect(0, 0, 640, 360);
  const start = keys(f, [[0, 724], [18, 548], [21, 421], [30, 82], [40, -75], [54, -150]]);
  const end = keys(f, [[0, 1700], [188, 1530], [200, 831], [210, 438], [220, 320], [230, 273]]);
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(start, 228, Math.max(1, end - start), 31, 15);
  ctx.clip();
  ctx.strokeStyle = p.ink;
  ctx.lineWidth = 8;
  ctx.stroke();
  const roll = (f * 3.8 + Math.max(0, f - 174) * 8) % 53.4;
  for (let x = start + 17 + roll; x < Math.min(end, 700); x += 53.4) {
    if (x < -12) continue;
    ctx.fillStyle = p.ink;
    ctx.beginPath();
    ctx.arc(x, 244.7, 8.5, 0, 7);
    ctx.fill();
  }
  ctx.restore();
  const front = keys(f, [
    [0, 760],
    [10, 636],
    [20, 594],
    [30, 455],
    [40, 285],
    [50, 234],
    [60, 221],
    [80, 221],
    [90, 253],
    [104, 401],
    [120, 402],
    [140, 426],
    [150, 516],
    [162, 600],
    [180, 576],
    [190, 463],
    [202, 50],
    [210, -135],
    [220, -251],
    [230, -310],
  ]);
  const slips = [
    { task: 0, offset: 0 },
    { task: 1, offset: 192 },
    { task: 2, offset: 375 },
    { task: 3, offset: -206, land: 80 },
    { task: 4, offset: -398, land: 135 },
    { task: 2, offset: -589, land: 178 },
  ];
  if (!p.tasks.length) return;
  const blur = 3.8 * ease(f, 185, 193) * (1 - ease(f, 202, 212));
  for (const { task, offset, land } of slips) {
    const arrival = land === undefined ? 1 : ease(f, land - 13, land);
    if (!arrival) continue;
    const x = front + offset - 147 * (1 - arrival);
    const y = 220 - 149 * (1 - arrival);
    if (x < -210 || x > 670) continue;
    ctx.save();
    if (blur > .1) ctx.filter = "blur(" + blur + "px)";
    taskSlip(ctx, p.tasks[task % p.tasks.length], x, y, (1 - arrival) * .75);
    ctx.restore();
  }
}

export const { fps, frames } = component;

export type TaskCardConveyorProps = NonNullable<Parameters<typeof draw>[2]> & {
  frame?: number;
  className?: string;
};

export default function TaskCardConveyor({ frame = 0, className, ...options }: TaskCardConveyorProps) {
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
      aria-label={"Task Card Conveyor"}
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
