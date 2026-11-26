// Draw in the scene's 640 × 360 coordinate system.
export function box(ctx: CanvasRenderingContext2D, x: number, y: number, width: number, height: number, radius: number, color: CanvasRenderingContext2D["fillStyle"]) {
  ctx.beginPath();
  ctx.roundRect(x, y, width, height, radius);
  ctx.fillStyle = color;
  ctx.fill();
}

export function label(ctx: CanvasRenderingContext2D, text: string, x: number, y: number, size: number, color: string, align: CanvasTextAlign = 'center', weight = 400, maxWidth?: number, family = '"Helvetica Neue", Arial, sans-serif') {
  ctx.font = weight + ' ' + size + 'px ' + family;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillStyle = color;
  if (maxWidth === undefined) ctx.fillText(text, x, y);
  else ctx.fillText(text, x, y, maxWidth);
}

export function glow(ctx: CanvasRenderingContext2D, x: number, y: number, rx: number, ry: number, color: string) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(rx, ry);
  const gradient = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
  gradient.addColorStop(0, color);
  gradient.addColorStop(1, 'rgb(from ' + color + ' r g b / 0)');
  ctx.fillStyle = gradient;
  ctx.fillRect(-1, -1, 2, 2);
  ctx.restore();
}

export function hand(ctx: CanvasRenderingContext2D, x: number, y: number, scale = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.rotate(-0.32);
  const shape = new Path2D('M0 0 Q0 -3 2 -3 Q4 -3 4 0 L4 4 Q6 1 8 4 Q10 2 12 5 Q16 3 16 8 L15 15 Q14 19 9 19 L5 18 L-2 11 Q-4 7 -1 7 L1 9 Z');
  ctx.fillStyle = 'white';
  ctx.strokeStyle = '#343434';
  ctx.lineWidth = 1;
  ctx.fill(shape);
  ctx.stroke(shape);
  ctx.restore();
}
