export async function installerSource(id: string): Promise<string> {
  const response = await fetch('/r/' + id + '.json');
  if (!response.ok) throw Error('Installer unavailable for ' + id);
  const item = await response.json();
  const entry = item.files.find((file: {path: string}) => file.path === id + '.tsx');
  if (typeof entry?.content !== 'string') throw Error('Missing React source for ' + id);
  return entry.content;
}
