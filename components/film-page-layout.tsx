import LiquidPage from './mockups/liquid/liquid-page';
import './film-page.css';

export default function FilmPageLayout({children}: {children: React.ReactNode}) {
  return <LiquidPage homepage><div className="film-page">{children}</div></LiquidPage>;
}
