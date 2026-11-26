export function sourceTime(source, fps) {
  return source.startSeconds ?? source.sampleSeconds ?? (source.startFrame != null && fps > 0 ? source.startFrame / fps : null);
}

export function sourceLink(source, fps) {
  if (source.reference) return source.reference;
  const at = sourceTime(source, fps);
  return at == null ? source.page : source.page + '#t=' + at;
}
