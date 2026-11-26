'use client';
import {useEffect, useRef} from 'react';
import {enableComparisons} from './compare';

// Checked-in frame measurements and artwork from the offline motion review.
export default function Report({html}) {
  const root = useRef<HTMLDivElement | null>(null);
  useEffect(() => root.current ? enableComparisons(root.current) : undefined, []);
  return <div ref={root} dangerouslySetInnerHTML={{__html:html}}/>;
}
