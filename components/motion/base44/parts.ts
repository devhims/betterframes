// Positions and type sizes use the caller's canvas coordinates. All motion is seekable.
const clamp = value => Math.max(0, Math.min(1, value));
const face = '"Helvetica Neue", Arial, sans-serif';

function countAt(text, progress) {
  const letters = Array.from(text);
  return letters.slice(0, Math.round(letters.length * clamp(progress))).join('');
}

export function drawTypedLine(ctx, {
  text, x, baseline, progress = 1, size = 20, fontFamily = face, weight = 300,
  color = '#101010', tracking = 0, caret = false, caretHeight = size, caretGap = 3,
}) {
  ctx.save();
  ctx.font = weight + ' ' + size + 'px ' + fontFamily;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.letterSpacing = tracking + 'px';
  ctx.fillStyle = color;
  const visible = countAt(text, progress);
  ctx.fillText(visible, x, baseline);
  if (caret) {
    const end = x + ctx.measureText(visible).width + caretGap;
    ctx.fillRect(end, baseline - (size * .72 + caretHeight) / 2, Math.max(1, size * .048), caretHeight);
  }
  ctx.restore();
}

export function drawDialogue(ctx, {
  x, baseline, lines, reply, replyX, replyBaseline, replyOpacity = 1,
  lastLineProgress = 1, size = 19, lineHeight = 22.5, color, fontFamily = face, tracking = -.29,
}) {
  lines.forEach((text, index) => drawTypedLine(ctx, {
    text, x, baseline: baseline + index * lineHeight, size, color, tracking, fontFamily,
    progress: index === lines.length - 1 ? lastLineProgress : 1,
  }));
  if (!reply || replyOpacity <= 0) return;
  ctx.save();
  ctx.globalAlpha *= clamp(replyOpacity);
  drawTypedLine(ctx, { text: reply, x: replyX, baseline: replyBaseline, size, color, tracking, fontFamily });
  ctx.restore();
}

function panel(ctx, x, y, w, h, r, fill) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.fillStyle = fill;
  ctx.fill();
}

export function drawPrompt(ctx, {
  x, y, width = 655, text, progress = 1, caret = true, hint = '', label = 'Suggestions',
  color = '#101010', surface = '#fcfcfc', surround = '#d6d6d6', fontFamily = face,
}) {
  ctx.save();
  ctx.translate(x, y);
  panel(ctx, -14, -16, width + 28, 130, 30, surround);
  panel(ctx, 0, 0, width, 84, 14, surface);
  drawTypedLine(ctx, { text: '+', x: 20, baseline: 53, size: 34, color: '#777777', fontFamily });
  ctx.save();
  ctx.beginPath();
  ctx.rect(44, 0, Math.max(0, width - 56), 84);
  ctx.clip();
  drawTypedLine(ctx, { text, x: 50, baseline: 53, size: 36, tracking: -.63, progress, caret,
    caretHeight: 42, fontFamily, color });
  ctx.restore();
  if (hint) {
    drawTypedLine(ctx, { text: label, x: 8, baseline: 103, size: 14, weight: 400, tracking: -.6, color, fontFamily });
    ctx.font = '400 14px ' + fontFamily;
    ctx.letterSpacing = '-.6px';
    drawTypedLine(ctx, { text: ' › ' + hint, x: 9 + ctx.measureText(label).width, baseline: 103,
      size: 14, tracking: -.22, color: '#929292', fontFamily });
  }
  ctx.restore();
}
