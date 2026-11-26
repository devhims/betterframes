import { paint as paintOrb } from '../fluid/orb.mjs';

function bloom(ctx, x, y, radius, stops) {
  const fill = ctx.createRadialGradient(x, y, 0, x, y, radius);
  stops.forEach(([offset, color]) => fill.addColorStop(offset, color));
  ctx.fillStyle = fill;
  ctx.fillRect(-1, -1, 2, 2);
}

export function drawOrb(ctx, { x, y, radius, seconds = 0, warm = '#ff8900', light = '#fff328' }) {
  if (radius <= 0) return;
  if (paintOrb(ctx, seconds, warm, light, x-radius*1.045, y-radius*1.045, radius*2.09, radius*2.09)) return;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(radius, radius);
  ctx.beginPath();
  const phase = seconds * 3.65;
  for (let i = 0; i <= 80; i++) {
    const a = i * Math.PI / 40;
    const r = 0.98 + 0.017 * Math.sin(3 * a + phase) + 0.012 * Math.cos(2 * a - phase);
    const px = r * Math.cos(a), py = r * Math.sin(a);
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.clip();
  ctx.fillStyle = '#f1ebe2';
  ctx.fillRect(-1, -1, 2, 2);
  bloom(ctx, -.3, -.72, .88, [[0,'#acc6ed'],[.57,'#dce3ed'],[1,'#dce3ed00']]);
  const drift = Math.sin(phase - 1);
  const lightMix = Math.max(0, Math.min(1, (seconds - .36) * 2.2));
  ctx.save();
  ctx.globalAlpha *= .1 + .9 * lightMix;
  bloom(ctx, .04 - .17 * drift, -.15 - .58 * drift, 1.15, [[0,light],[.32,light],[1,'#fff56800']]);
  ctx.restore();
  bloom(ctx, .12 + .19 * Math.sin(phase), .40 + .10 * Math.cos(phase), 1.07,
    [[0,warm],[.2,warm],[.64,'#f6af55be'],[1,'#ffc75000']]);
  bloom(ctx, 0, 0, 1, [[0,'#ffffff00'],[.78,'#ffffff00'],[.96,'#ffffff96'],[1,'#fffaf4']]);
  ctx.restore();
}
