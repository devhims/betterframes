// Each film's share image: the company, the film and its motion style beside the film's poster.
// It carries no counts, so it never goes stale; the page description says how many components were
// rebuilt from the film, and that text updates on every deploy.
import {getFilms, getRecordedFilms} from '../../../lib/catalog';
import {ogFrame, ogSize, pageImage} from '../../../lib/og-image.tsx';

export const size = ogSize;
export const contentType = 'image/png';
export const alt = 'A launch film on Better Frames';
export const generateStaticParams = () => [...getFilms().map(f => ({id:f.id})), ...getRecordedFilms().map(f => ({id:f.slug}))];

export default async function Image({params}: {params: Promise<{id: string}>}) {
  const {id} = await params;
  // The same film the page shows: a recorded film by its address, or a YouTube film by its ID.
  const recorded = getRecordedFilms().find(f => f.slug === id);
  const youtube = recorded ? null : getFilms().find(f => f.id === id)!;
  const cardPoster = youtube?.cardPoster;
  const style = youtube?.style ?? '';
  return pageImage({
    eyebrow: ['Launch film', recorded ? recorded.company || recorded.channel : youtube!.company, (recorded ?? youtube)!.duration].filter(Boolean).join(' · '),
    title: (recorded ?? youtube)!.product,
    detail: style ? style.charAt(0).toUpperCase() + style.slice(1) : 'Watch the film and the motion rebuilt from it',
    frame: await ogFrame(recorded ? recorded.poster : cardPoster ? cardPoster.base + '.' + cardPoster.widths.at(-1) + '.webp' : null, 900),
  });
}
