export function sourceTime(source, fps) {
  return source.startSeconds ?? source.sampleSeconds ?? (source.startFrame != null && fps > 0 ? source.startFrame / fps : null);
}

export function sourceLink(source, fps) {
  if (source.reference) return source.reference;
  const at = sourceTime(source, fps);
  if (at == null) return source.page;
  const layer = source.layerId ? '&component=' + encodeURIComponent(source.layerId) : '';
  return source.page + '#t=' + at + layer;
}
