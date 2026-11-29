import '@fontsource-variable/geist';
import '@fontsource-variable/geist-mono';
import { Analytics } from '@vercel/analytics/next';
import './globals.css';
import { initialThemeScript } from '../lib/theme';
import BetterFramesShell from '../components/better-frames-shell';
import './mockups/mockups.css';

export const metadata = {
  title: { default: 'Better Frames', template: '%s · Better Frames' },
};
export default function Layout({children}: {children: React.ReactNode}) {
  return (
    <html lang="en" data-scroll-behavior="smooth" suppressHydrationWarning>
      <head><script dangerouslySetInnerHTML={{__html:initialThemeScript}}/>
        {/* Preview clips and component posters come from the media host. Open the connection before the first card asks. */}
        <link rel="preconnect" href="https://media.betterframes.dev"/></head>
      <body>
        <a href="#main" className="skip">Skip to content</a>
        <BetterFramesShell>{children}</BetterFramesShell>
        <Analytics />
      </body>
    </html>
  );
}
