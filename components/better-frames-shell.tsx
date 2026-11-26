'use client';
import { usePathname } from 'next/navigation';
import { Shell } from './mockups/kit';

export default function BetterFramesShell({children}: {children: React.ReactNode}) {
  const path = usePathname();
  if (path?.startsWith('/mockups/')) return children;
  return <Shell homepage>{children}</Shell>;
}
