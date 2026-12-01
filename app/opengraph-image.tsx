// The share image for the site: a contact sheet of launch-film frames beside the headline and the
// catalog counts. It is rendered at build time from the same data as the homepage, so the counts
// and frames follow the catalog on every deploy.
import {readFile} from 'node:fs/promises';
import {join} from 'node:path';
import {ImageResponse} from 'next/og';
import sharp from 'sharp';
import {getFilmSummaries} from '../lib/catalog';
import {homepageCatalog} from '../lib/homepage-catalog.ts';
import registry from '../public/registry/index.json';

const size = {width: 1200, height: 630};
const alt = 'Better Frames: Learn motion from the best launch films.';

// Companies shown first when they have a film in the catalog, so the sheet leads with names people
// know. Any free cells are filled with the most viewed films from other companies.
const featured = ['Grammarly', 'Figma', 'OpenAI', 'Google', 'Midjourney', 'Adobe', 'Perplexity', 'Attio', 'Base44', 'Wix',
  'PostHog', 'Mistral AI', 'Lovable', 'Retool', 'Webflow', 'Microsoft', 'Airtable', 'Gamma', 'Nothing', 'Sketch',
  'LottieFiles', 'HubSpot', 'Xero', 'Ramp'];
const CELLS = 24;

function catalog() {
  const {films} = homepageCatalog(getFilmSummaries(), registry.components);
  return {films, filmCount: films.length, componentCount: registry.components.length};
}

// The counts are part of the image address, so a new count gives social sites a new image to fetch
// instead of the copy they cached.
export function generateImageMetadata() {
  const {filmCount, componentCount} = catalog();
  return [{id: filmCount + '-' + componentCount, alt, size, contentType: 'image/png'}];
}

type Film = ReturnType<typeof catalog>['films'][number];
function pickFrames(films: Film[]) {
  const best = new Map<string, Film>();
  for (const film of [...films].sort((a, b) => (b.views ?? 0) - (a.views ?? 0))) {
    if (film.company && film.cardPoster && !best.has(film.company)) best.set(film.company, film);
  }
  const first = featured.filter(company => best.has(company));
  const rest = [...best.keys()].filter(company => !featured.includes(company));
  return [...first, ...rest].map(company => best.get(company)!);
}

// The posters are WebP, which the image renderer cannot read, so each becomes a small JPEG.
async function frame(film: Film) {
  const {base, widths} = film.cardPoster!;
  const width = widths.find(w => w >= 384) ?? widths.at(-1);
  const response = await fetch(base + '.' + width + '.webp', {signal: AbortSignal.timeout(30000)});
  if (!response.ok) throw Error('Share image poster unavailable: ' + film.id + ' (HTTP ' + response.status + ')');
  const jpeg = await sharp(Buffer.from(await response.arrayBuffer())).resize({width: 384}).jpeg({quality: 78}).toBuffer();
  return 'data:image/jpeg;base64,' + jpeg.toString('base64');
}

const font = (file: string) => readFile(join(process.cwd(), 'assets/og', file));

export default async function Image() {
  const {films, filmCount, componentCount} = catalog();
  // A poster that fails to load gives its cell to the next film rather than failing the build.
  const candidates = pickFrames(films).slice(0, CELLS + 8);
  const [loaded, icon, regular, medium, semibold, mono] = await Promise.all([
    Promise.allSettled(candidates.map(frame)),
    readFile(join(process.cwd(), 'app/icon.svg'), 'base64'),
    font('Geist-Regular.ttf'), font('Geist-Medium.ttf'), font('Geist-SemiBold.ttf'), font('GeistMono-Regular.ttf'),
  ]);
  const shown = candidates.map((film, i) => ({film, result: loaded[i]})).filter(({result}) => result.status === 'fulfilled').slice(0, CELLS);
  const picked = shown.map(({film}) => film);
  const frames = shown.map(({result}) => (result as PromiseFulfilledResult<string>).value);
  const glass = {background: 'linear-gradient(180deg, rgba(255,255,255,.07), rgba(255,255,255,.03))',
    border: '1px solid rgba(255,255,255,.11)'};
  const dot = <div style={{width: 6, height: 6, borderRadius: 6, background: '#e8e8e8', boxShadow: '0 0 0 4px rgba(255,255,255,.08)'}}/>;
  return new ImageResponse(
    <div style={{width: '100%', height: '100%', display: 'flex', position: 'relative', background: '#0b0c0f', color: '#fafafa', fontFamily: 'Geist'}}>
      <div style={{position: 'absolute', top: -86, left: 505, width: 960, display: 'flex', flexWrap: 'wrap', rowGap: 22, columnGap: 14,
        transform: 'rotate(-7deg)', transformOrigin: '0 0'}}>
        {picked.map((film, i) => <div key={film.id} style={{width: 229, display: 'flex', flexDirection: 'column', padding: '7px 7px 0', borderRadius: 13, ...glass}}>
          <img src={frames[i]} width={215} height={121} style={{borderRadius: 7, objectFit: 'cover'}}/>
          <div style={{display: 'flex', gap: 8, padding: '7px 3px 8px', fontFamily: 'Geist Mono', fontSize: 11, letterSpacing: .4,
            textTransform: 'uppercase', color: '#9a9aa2'}}>
            <span style={{color: '#5f5f67'}}>{String(i + 1).padStart(2, '0')}</span><span>{film.company}</span>
          </div>
        </div>)}
      </div>
      <div style={{position: 'absolute', top: 0, left: 0, width: 1200, height: 630, display: 'flex',
        backgroundImage: 'linear-gradient(90deg, #0b0c0f 0%, #0b0c0f 41%, rgba(11,12,15,.8) 50%, rgba(11,12,15,.2) 66%, rgba(11,12,15,0) 80%)'}}/>
      <div style={{position: 'absolute', top: 0, left: 0, width: 1200, height: 630, display: 'flex',
        backgroundImage: 'linear-gradient(0deg, rgba(11,12,15,.7), rgba(11,12,15,0) 30%)'}}/>
      <div style={{position: 'absolute', left: 56, top: 52, bottom: 52, width: 500, display: 'flex', flexDirection: 'column'}}>
        <div style={{display: 'flex', alignItems: 'center', gap: 11, fontSize: 21, fontWeight: 600}}>
          <img src={'data:image/svg+xml;base64,' + icon} width={34} height={34}/>Better Frames
        </div>
        <div style={{marginTop: 'auto', fontSize: 60, fontWeight: 600, letterSpacing: -2.1, lineHeight: 1.02}}>
          Learn motion from the best launch films.
        </div>
        <div style={{marginTop: 26, display: 'flex', alignItems: 'center', gap: 12, fontSize: 18, color: '#a3a3a3'}}>
          <span><span style={{color: '#fafafa', fontWeight: 500}}>{filmCount}</span>&nbsp;launch films</span>{dot}
          <span><span style={{color: '#fafafa', fontWeight: 500}}>{componentCount}</span>&nbsp;installable components</span>
        </div>
        <div style={{marginTop: 28, fontFamily: 'Geist Mono', fontSize: 14, color: '#8b8b93'}}>betterframes.dev</div>
      </div>
    </div>,
    {...size, fonts: [
      {name: 'Geist', data: regular, weight: 400}, {name: 'Geist', data: medium, weight: 500},
      {name: 'Geist', data: semibold, weight: 600}, {name: 'Geist Mono', data: mono, weight: 400},
    ]},
  );
}
