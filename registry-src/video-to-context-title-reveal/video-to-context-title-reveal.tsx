"use client";

import { type ExtractedSceneProps, NativeScene } from "./video-to-context-title-reveal-scene";

export const fps = 30;
export const frames = 91;
export const defaults = {
  "variant": "launch-hook",
  "content": {
    "title": "Video in.",
    "subtitle": "Context out.",
  },
  "brand": {
    "background": "#0b0906",
    "surface": "#191512",
    "foreground": "#f5f3ef",
    "accent": "#ef3a37",
    "fontFamily": "Geist, Arial, sans-serif",
  },
};

export type VideoToContextTitleRevealProps = Partial<ExtractedSceneProps> & { variant?: string };

export default function VideoToContextTitleReveal({
  frame = 0,
  fps: frameRate = fps,
  timeScale = 1,
  offsetSeconds = 0,
  variant = defaults.variant,
  content = defaults.content,
  brand = defaults.brand,
  data,
  ...props
}: VideoToContextTitleRevealProps) {
  const seconds = frame / frameRate * timeScale + offsetSeconds;
  const sceneFrame = seconds * frameRate;
  const hook = seconds >= 0 && seconds < 3.023
    ? (
      <NativeScene
        {...props}
        embedded
        scene={variant || "launch-hook"}
        frame={sceneFrame}
        fps={frameRate}
        brand={brand}
        content={content}
        data={data}
      />
    )
    : undefined;

  return (
    <NativeScene
      {...props}
      scene="launch-sequence"
      frame={sceneFrame}
      fps={frameRate}
      brand={brand}
      mounts={hook ? { hook } : {}}
    />
  );
}
