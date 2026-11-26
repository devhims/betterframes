import 'react';

declare module 'react' {
  interface CSSProperties {
    [customProperty: `--${string}`]: string | number | undefined;
  }
}
declare global {
  interface Navigator {
    connection?: { saveData?: boolean };
  }
  interface Window {
    seekComponent(frame: number, props?: Record<string, unknown>): void;
  }
}
