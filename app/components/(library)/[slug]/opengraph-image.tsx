// Each component's share image: its category, name and source film beside its own preview frame.
import registry from '../../../../public/registry/index.json';
import {ogFrame, ogSize, pageImage} from '../../../../lib/og-image.tsx';

export const size = ogSize;
export const contentType = 'image/png';
export const alt = 'A Better Frames motion component';
export const generateStaticParams = () => registry.components.map(({id}) => ({slug:id}));

export default async function Image({params}: {params: Promise<{slug: string}>}) {
  const {slug} = await params;
  const item = registry.components.find(item => item.id === slug)!;
  const film = item.source?.film, company = item.source?.company;
  const credit = !film ? (item.origin || 'Better Frames original')
    : (item.edition === 'Source-themed primitive' ? 'Inspired by ' : 'Rebuilt from ') + film
      + (company && !film.toLowerCase().includes(company.toLowerCase()) ? ' · ' + company : '');
  return pageImage({
    eyebrow: 'Component · ' + item.category,
    title: item.name,
    detail: credit,
    chip: item.tier === 'pro' ? 'Pro' : 'Free',
    frame: await ogFrame(item.poster, 900),
  });
}
