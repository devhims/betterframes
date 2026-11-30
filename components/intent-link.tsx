'use client';
import { useState } from 'react';
import Link from 'next/link';

// For links in long grids: prefetch only once the pointer or focus reaches the link, not as it scrolls into view.
export default function IntentLink({onMouseEnter, onFocus, ...props}: React.ComponentProps<typeof Link>) {
  const [intent, setIntent] = useState(false);
  return <Link {...props} prefetch={intent ? null : false}
    onMouseEnter={event => { setIntent(true); onMouseEnter?.(event); }}
    onFocus={event => { setIntent(true); onFocus?.(event); }}/>;
}
