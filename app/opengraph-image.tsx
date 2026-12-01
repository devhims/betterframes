// The share image for the site: a contact sheet of launch-film frames beside the headline and the
// catalog counts. It is rendered at build time from the same data as the homepage, so the counts
// and frames follow the catalog on every deploy.
import {ImageResponse} from 'next/og';
import {getFilmSummaries} from '../lib/catalog';
import {glass, ogFonts, ogFrame, ogIcon} from '../lib/og-image.tsx';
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

export default async function Image() {
  const {films, filmCount, componentCount} = catalog();
  // A poster that fails to load gives its cell to the next film rather than failing the build.
  const candidates = pickFrames(films).slice(0, CELLS + 8);
  const [loaded, icon, fonts] = await Promise.all([
    Promise.all(candidates.map(film => ogFrame(film.cardPoster!.base + '.' + (film.cardPoster!.widths.find(w => w >= 384) ?? film.cardPoster!.widths.at(-1)) + '.webp', 384))),
    ogIcon(), ogFonts(),
  ]);
  const shown = candidates.map((film, i) => ({film, frame: loaded[i]})).filter(({frame}) => frame).slice(0, CELLS);
  const picked = shown.map(({film}) => film);
  const frames = shown.map(({frame}) => frame!);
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
          <img src={icon} width={34} height={34}/>Better Frames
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
    {...size, fonts},
  );
}
