// Older search links use sentence case for these two types.
export function canonicalComponentType(value: string) {
  if (value === 'Task queue') return 'Task Queue';
  if (value === 'Word reveal') return 'Word Reveal';
  return value;
}
