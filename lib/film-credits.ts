import { readFileSync } from 'node:fs';
import { parse } from 'csv-parse/sync';

const companies: Record<string,string> = {
  Claude: 'Anthropic', 'Google Chrome': 'Google', 'Adobe Firefly': 'Adobe',
  'Adobe Substance 3D': 'Adobe', 'Microsoft Copilot': 'Microsoft', 'Figma Weave': 'Figma',
  'Spotify R&D': 'Spotify', 'Superhuman HQ': 'Superhuman', Mistral: 'Mistral AI',
};

export function readFilmCatalog(file: string | URL): Record<string,string>[] {
  return parse<Record<string,string>>(readFileSync(file, 'utf8'), { columns: true, skip_empty_lines: true, bom: true });
}

export function filmCompany(row: Record<string,string>) {
  return row.company || companies[row.channel] || row.channel;
}
