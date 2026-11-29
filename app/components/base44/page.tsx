import Base44Player from './player';
import {chapters} from '../../../components/motion/base44/sequence.ts';
import {publishedPreview} from '../../../lib/preview-media.ts';

export const metadata = { title: 'Base44 motion components' };

export default function Page() {
  // Resolve clip URLs here so the client player doesn't bundle the media manifest.
  const clips = Object.fromEntries(chapters.map(chapter => [chapter.id, publishedPreview('/component-previews/' + chapter.id + '.mp4')]));
  return <Base44Player clips={clips}/>;
}
