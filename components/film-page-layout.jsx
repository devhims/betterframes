import LiquidPage from './mockups/liquid/liquid-page';
import './film-page.css';

export default function FilmPageLayout({children}) {
  return <LiquidPage homepage><div className="film-page">{children}</div></LiquidPage>;
}
