type Segment = {start: number; preview?: string; layerId?: string};

function componentId(row: Segment) {
  return row.layerId ?? row.preview?.match(/^\/components\/([^/?]+)/)?.[1];
}

// Foreground and background can share the same first frame. Keep old time links valid.
export function filmHash(time: number, id: string | undefined, rows: Segment[] = []) {
  const matches = rows.filter(row => Math.abs(row.start - time) < 1e-6);
  const suffix = id && matches.length > 1 && matches.some(row => componentId(row) === id)
    ? '&component=' + encodeURIComponent(id) : '';
  return '#t=' + time + suffix;
}

export function segmentHash(row: Segment, rows: Segment[]) {
  return filmHash(row.start, componentId(row), rows);
}

export function readFilmHash<T extends Segment>(hash: string, rows: T[]) {
  const match = /^#t=(\d+(?:\.\d+)?)(?:&component=([a-z0-9-]+))?$/.exec(hash);
  if (!match) return {time: 0, row: null};
  const time = Number(match[1]);
  const matches = rows.filter(row => Math.abs(row.start - time) < 1e-6);
  const selected = match[2] && matches.find(row => componentId(row) === match[2]);
  return {time, row: selected || matches[0] || null};
}
