'use client';
import {useState} from 'react';
import Link from 'next/link';
import {ArrowUpRight, Play} from 'lucide-react';
import ComponentTier from './component-tier';

function sourceStamp(seconds) {
  const hundredths = Math.round(seconds * 100);
  return Math.floor(hundredths / 6000) + ':' + ((hundredths % 6000) / 100).toFixed(2).padStart(5, '0');
}

// Gallery thumbnails measure 136-151 CSS pixels on phones and desktops.
function Thumbnail({item}) {
  const srcSet = item.posterWidth ? (item.posterSmall ? item.posterSmall + ' 384w, ' : '') + item.poster + ' ' + item.posterWidth + 'w' : undefined;
  return <img src={item.poster} srcSet={srcSet} sizes={srcSet ? '160px' : undefined} alt="" loading="lazy"/>;
}

export default function FilmComponentGallery({items}) {
  const [active, setActive] = useState<string | null>(null);
  if (!items.length) return null;
  return <section className="film-gallery" aria-labelledby="film-components">
    <h2 id="film-components">Components from this film <span className="mk-count">{items.length}</span></h2>
    <ul>{items.map(item => <li data-glass="" data-glass-card="" key={item.id}>
      <div className="film-card-media">
        {active === item.id && item.clip
          ? <video key={item.id} src={item.clip} poster={item.poster} aria-label={item.name + ' preview'}
              controls autoPlay muted playsInline onError={() => setActive(null)}/>
          : item.clip ? <button type="button" aria-label={'Play ' + item.name} onClick={() => setActive(item.id)}>
              <Thumbnail item={item}/><span><Play size={12} fill="currentColor"/></span>
            </button>
          : <Link href={item.preview} aria-label={'Open ' + item.name}><Thumbnail item={item}/></Link>}
      </div>
      <h3><Link href={item.preview}>{item.name}<ArrowUpRight size={13}/></Link></h3>
      <div className="film-card-meta"><ComponentTier tier={item.tier}/>
        {item.at != null && <a href={(item.alternate ? item.sourcePage : '') + '#t=' + item.at}
          aria-label={'See ' + item.name + ' at ' + sourceStamp(item.at) + (item.alternate ? ' in the alternate cut' : ' in the film')}
          onClick={event => {
            if (item.alternate || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
            setActive(null);
            document.querySelector('.film-screen-frame, [aria-label="Film segment review"]')?.scrollIntoView({block:'center'});
            if (location.hash === '#t=' + item.at) window.dispatchEvent(new Event('hashchange'));
          }}>{item.alternate && 'Alternate cut · '}{sourceStamp(item.at)}</a>}
      </div>
    </li>)}</ul>
  </section>;
}
