// The epsilon preserves exact frame boundaries when converting from another timeline.
export function frameAt(seconds, frames, fps) {
  return Math.max(0, Math.min(frames - 1, Math.floor(seconds * fps + 1e-8)));
}

export function valueAt(frame, keys) {
  for (let i = 1; i < keys.length; i++) {
    const [end, b] = keys[i];
    if (frame <= end) {
      const [start, a] = keys[i - 1];
      return a + (b - a) * Math.max(0, (frame - start) / (end - start));
    }
  }
  return keys.at(-1)[1];
}

export function typedAt(frame, cues, sourceLength) {
  let count = 0;
  for (const [start, length] of cues) {
    if (frame < start) break;
    count = length;
  }
  return count / sourceLength;
}
