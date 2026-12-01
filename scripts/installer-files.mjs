import {readFile, readdir} from 'node:fs/promises';
import {componentName} from '../lib/component-name.ts';

function file(path, content) {
  return {path, type:'registry:file', target:'@components/betterframes/' + path, content};
}

// A source directory contains the complete, reviewed install for one component.
export async function authoredFiles(root, id) {
  const dir = new URL('registry-src/' + id + '/', root);
  let entries;
  try {
    entries = await readdir(dir, {withFileTypes:true});
  } catch (error) {
    if (error.code === 'ENOENT') return null;
    throw error;
  }
  const main = id + '.tsx';
  const names = entries.map(entry => {
    if (!entry.isFile() || !/^[\w-]+(?:\.d)?\.(tsx?|jsx?|css)$/.test(entry.name)) {
      throw Error('Unexpected installer source: ' + id + '/' + entry.name);
    }
    if (entry.name !== main && !entry.name.startsWith(id + '.') && !entry.name.startsWith(id + '-')) {
      throw Error('Installer filename must be scoped to ' + id + ': ' + entry.name);
    }
    return entry.name;
  });
  if (!names.includes(main)) throw Error('Missing installer entry: ' + id + '/' + main);
  return Promise.all([main, ...names.filter(name => name !== main).sort()].map(async name =>
    file(name, await readFile(new URL(name, dir), 'utf8'))));
}

export function motionFiles(item, source) {
  const {id, fps, frames} = item;
  const name = componentName(id);
  const renderer = './' + id + '-renderer.js';
  const canvas = item.format === 'canvas';
  const prepare = Boolean(item.initialize);
  const controls = `export const fps = ${fps};
export const frames = ${frames};

export const defaults = ${JSON.stringify(item.defaults ?? {}, null, 2)};`;
  const propsName = name + 'Props';
  const exported = source.slice(source.lastIndexOf('export {'));
  const has = key => new RegExp('\\b' + key + '\\s*[,}]').test(exported);
  const helperExports = ['component', 'presets', 'drawStudioEditor'].filter(has);
  const otherExports = helperExports.length ? `export { ${helperExports.join(', ')} } from "${renderer}";\n` : '';
  const entry = canvas ? `"use client";

import { useEffect, useRef } from "react";
import { draw${prepare ? ', prepare' : ''} } from "${renderer}";

export { draw${prepare ? ', prepare' : ''} };
${otherExports}${controls}

export type ${propsName} = Partial<typeof defaults> & { frame?: number; className?: string };

export default function ${name}({ frame = 0, className, ...options }: ${propsName}) {
  const canvas = useRef<HTMLCanvasElement>(null);
${prepare ? '  const resources = useRef<Promise<unknown> | null>(null);\n' : ''}
  useEffect(() => {
    const ctx = canvas.current?.getContext("2d");
    if (!ctx) return;
    function paint(context: CanvasRenderingContext2D) {
      context.save();
      try {
        context.scale(context.canvas.width / 640, context.canvas.height / 360);
        context.clearRect(0, 0, 640, 360);
        draw(context, frame / fps, { ...defaults, ...options });
      } finally {
        context.restore();
      }
    }
    ${prepare ? `let active = true;
    const render = () => { if (active) paint(ctx); };
    resources.current ??= prepare();
    void resources.current.then(render, render);
    return () => { active = false; };` : 'paint(ctx);'}
  }, [frame, options]);

  return <canvas ref={canvas} width={1280} height={720} className={className}
    style={{ display: "block", width: "100%", height: "auto" }} aria-label={${JSON.stringify(item.name)}} />;
}
` : prepare ? `"use client";

import { useEffect, useState } from "react";
import Scene, { prepare } from "${renderer}";

export { prepare };
${otherExports}${controls}

export type ${propsName} = Partial<typeof defaults> & {
  frame?: number;
  fps?: number;
  [option: string]: unknown;
};

export default function ${name}({ frame = 0, ...props }: ${propsName}) {
  // Until prepare() finishes, the scene paints a fallback. Draw it again once it is ready.
  const [ready, setReady] = useState(false);
  useEffect(() => {
    let active = true;
    const done = () => { if (active) setReady(true); };
    void prepare().then(done, done);
    return () => { active = false; };
  }, []);
  return <Scene key={ready ? "ready" : "loading"} {...defaults} {...props} frame={frame} />;
}
` : `"use client";

import Scene from "${renderer}";
${otherExports}
${controls}

export type ${propsName} = Partial<typeof defaults> & {
  frame?: number;
  fps?: number;
  [option: string]: unknown;
};

export default function ${name}({ frame = 0, ...props }: ${propsName}) {
  return <Scene {...defaults} {...props} frame={frame} />;
}
`;
  const declarations = [
    canvas ? 'export function draw(ctx: CanvasRenderingContext2D, seconds: number, options?: Record<string, unknown>): void;'
      : 'import type { ComponentType } from "react";\ndeclare const Scene: ComponentType<Record<string, unknown>>;\nexport default Scene;',
    prepare && 'export function prepare(): Promise<unknown>;',
    has('component') && 'export const component: { id: string; name: string; fps: number; frames: number; [key: string]: unknown };',
    has('presets') && 'export const presets: { id: string; name: string; [key: string]: unknown }[];',
    has('drawStudioEditor') && 'export function drawStudioEditor(ctx: CanvasRenderingContext2D, frame: number, props: Record<string, unknown>): void;',
  ].filter(Boolean).join('\n') + '\n';
  return [file(id + '.tsx', entry), file(id + '-renderer.js', source), file(id + '-renderer.d.ts', declarations)];
}
