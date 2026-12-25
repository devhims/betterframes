import './fonts.css';
import '@fontsource-variable/geist-mono';
import localFont from 'next/font/local';
import { Analytics } from '@vercel/analytics/next';
import Script from 'next/script';
import './globals.css';
import { initialThemeScript } from '../lib/theme';
import { initialAuthScript } from '../lib/auth-hint';
import BetterFramesShell from '../components/better-frames-shell';
import './mockups/mockups.css';

const geist = localFont({
  src: '../node_modules/@fontsource-variable/geist/files/geist-latin-wght-normal.woff2',
  weight: '100 900',
  display: 'swap',
  preload: true,
  adjustFontFallback: false,
  variable: '--font-geist',
});

export const metadata = {
  // Share images and links resolve against the live site.
  metadataBase: new URL('https://www.betterframes.dev'),
  title: { default: 'Better Frames', template: '%s · Better Frames' },
  twitter: { card: 'summary_large_image' },
};
export default function Layout({children}: {children: React.ReactNode}) {
  return (
    <html lang="en" className={geist.variable} data-scroll-behavior="smooth" suppressHydrationWarning>
      <head><script dangerouslySetInnerHTML={{__html:initialThemeScript}}/><script dangerouslySetInnerHTML={{__html:initialAuthScript}}/>
        {/* Preview clips and component posters come from the media host. Open the connection before the first card asks. */}
        <link rel="preconnect" href="https://media.betterframes.dev"/></head>
      <body>
        <a href="#main" className="skip">Skip to content</a>
        <BetterFramesShell>{children}</BetterFramesShell>
        <Analytics />
        {/* Cloudflare Web Analytics runs alongside Vercel Analytics. Loading it after the page finishes keeps
            its 10 KB script and extra connection away from posters and clips; it still reads the load timings. */}
        <Script strategy="lazyOnload" type="module" src="https://static.cloudflareinsights.com/beacon.min.js"
          data-cf-beacon='{"token": "e768193ebae2445a97d56431ad38b0f9"}'/>
      </body>
    </html>
  );
}
