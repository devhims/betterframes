'use client';

import {useLayoutEffect, useRef, type ReactNode} from 'react';
import styles from './detail.module.css';

// The inner panel sizes naturally, including when a source file finishes loading.
export default function PanelHeight({children}: {children:ReactNode}) {
  const frame = useRef<HTMLDivElement>(null);
  const body = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const outer = frame.current, inner = body.current;
    if (!outer || !inner) return;
    const measure = () => {
      outer.style.height = inner.getBoundingClientRect().height + 'px';
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(inner);
    return () => observer.disconnect();
  }, []);
  return <div ref={frame} className={styles.panelHeight}><div ref={body} className={styles.panelMeasure}>{children}</div></div>;
}
