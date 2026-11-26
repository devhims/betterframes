'use client';
import {useEffect, useRef} from 'react';
import {enableComparisons} from './compare';

// Local frame measurements and artwork from the offline motion review.
export default function Report({html}: {html:string}) {
  const root = useRef<HTMLDivElement | null>(null);
  useEffect(() => {
    if (!root.current) return;
    document.getElementById(location.hash.slice(1))?.scrollIntoView();
    return enableComparisons(root.current);
  }, [html]);
  return <div ref={root} dangerouslySetInnerHTML={{__html:html}}/>;
}
