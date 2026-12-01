// Shared pieces of the share images (opengraph-image routes). They are rendered at build time with
// next/og, which reads TTF fonts and PNG or JPEG images, so posters are converted with sharp.
import {readFile} from 'node:fs/promises';
import {join} from 'node:path';
import {ImageResponse} from 'next/og';
import sharp from 'sharp';

export const ogSize = {width: 1200, height: 630};

const read = (path: string) => readFile(join(process.cwd(), path));
const assets = Promise.all([
  read('assets/og/Geist-Regular.ttf'), read('assets/og/Geist-Medium.ttf'), read('assets/og/Geist-SemiBold.ttf'),
  read('assets/og/GeistMono-Regular.ttf'), read('app/icon.svg'),
]);

export async function ogFonts() {
  const [regular, medium, semibold, mono] = await assets;
  return [
    {name: 'Geist', data: regular, weight: 400 as const}, {name: 'Geist', data: medium, weight: 500 as const},
    {name: 'Geist', data: semibold, weight: 600 as const}, {name: 'Geist Mono', data: mono, weight: 400 as const},
  ];
}

export async function ogIcon() {
  return 'data:image/svg+xml;base64,' + (await assets)[4].toString('base64');
}

// A poster from the media host as a JPEG data URL, or null when it cannot be loaded, so one missing
// poster never fails the build.
export async function ogFrame(url: string | null | undefined, width: number) {
  if (!url) return null;
  try {
    const response = await fetch(url, {signal: AbortSignal.timeout(30000)});
    if (!response.ok) return null;
    const jpeg = await sharp(Buffer.from(await response.arrayBuffer())).resize({width, withoutEnlargement: true})
      .jpeg({quality: 82}).toBuffer();
    return 'data:image/jpeg;base64,' + jpeg.toString('base64');
  } catch {
    return null;
  }
}

export const glass = {background: 'linear-gradient(180deg, rgba(255,255,255,.07), rgba(255,255,255,.03))',
  border: '1px solid rgba(255,255,255,.11)'};
export const background = 'radial-gradient(60% 70% at 8% 0%, #20232b 0%, rgba(11,12,15,0) 70%), radial-gradient(55% 60% at 96% 100%, #2a241c 0%, rgba(11,12,15,0) 70%)';

export function Logo({icon}: {icon: string}) {
  return <div style={{display: 'flex', alignItems: 'center', gap: 11, fontSize: 21, fontWeight: 600}}>
    <img src={icon} width={34} height={34}/>Better Frames
  </div>;
}

// One page's card: what it is, its name and a credit line on the left, its frame on the right.
export async function pageImage({eyebrow, title, detail, chip, frame}: {
  eyebrow: string; title: string; detail: string; chip?: 'Free' | 'Pro'; frame: string | null;
}) {
  const icon = await ogIcon();
  const titleSize = title.length > 34 ? 44 : 52;
  return new ImageResponse(
    <div style={{width: '100%', height: '100%', display: 'flex', background: '#0b0c0f', backgroundImage: background,
      color: '#fafafa', fontFamily: 'Geist', padding: 56}}>
      <div style={{width: 432, display: 'flex', flexDirection: 'column'}}>
        <Logo icon={icon}/>
        <div style={{marginTop: 'auto', fontFamily: 'Geist Mono', fontSize: 14, letterSpacing: .6, textTransform: 'uppercase', color: '#9a9aa2'}}>{eyebrow}</div>
        <div style={{marginTop: 14, fontSize: titleSize, fontWeight: 600, letterSpacing: titleSize * -0.035, lineHeight: 1.04,
          display: 'block', lineClamp: 3}}>{title}</div>
        <div style={{marginTop: 18, fontSize: 20, lineHeight: 1.35, color: '#a3a3a3', display: 'block', lineClamp: 2}}>{detail}</div>
        <div style={{marginTop: 'auto', display: 'flex', alignItems: 'center', gap: 14}}>
          {chip && <div style={{display: 'flex', fontSize: 15, fontWeight: 500, padding: '4px 10px', borderRadius: 7,
            ...(chip === 'Pro' ? {background: '#fafafa', color: '#0b0c0f'} : {background: '#1d1e23', color: '#fafafa', border: '1px solid rgba(255,255,255,.14)'})}}>{chip}</div>}
          <div style={{fontFamily: 'Geist Mono', fontSize: 14, color: '#8b8b93'}}>betterframes.dev</div>
        </div>
      </div>
      <div style={{marginLeft: 'auto', alignSelf: 'center', display: 'flex', padding: 10, borderRadius: 22, ...glass}}>
        {frame
          ? <img src={frame} width={600} height={338} style={{borderRadius: 12, objectFit: 'cover'}}/>
          : <div style={{width: 600, height: 338, borderRadius: 12, background: '#16171c', display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
              <img src={icon} width={72} height={72}/>
            </div>}
      </div>
    </div>,
    {...ogSize, fonts: await ogFonts()},
  );
}
