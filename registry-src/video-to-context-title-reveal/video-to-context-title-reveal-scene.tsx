"use client";
import {
  createElement,
  type CSSProperties,
  type ReactNode,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
} from "react";
import { gsap } from "gsap";
import { definitions as rawDefinitions } from "./video-to-context-title-reveal-definitions";
import { programs } from "./video-to-context-title-reveal-timeline";

interface Brand {
  background: string;
  foreground: string;
  surface: string;
  accent: string;
  fontFamily: string;
}
interface FrameProps {
  frame: number;
  fps?: number;
  brand?: Partial<Brand>;
  className?: string;
  style?: CSSProperties;
}
function seconds(frame: number, fps = 30) {
  if (!Number.isFinite(frame) || !Number.isFinite(fps) || fps <= 0) {
    throw Error("frame must be finite and fps must be positive.");
  }
  return Math.max(0, frame) / fps;
}

export interface SceneContent {
  headline?: string;
  label?: string;
  prompt?: string;
  command?: string;
  badge?: string;
  url?: string;
  brandName?: string;
  title?: string;
  subtitle?: string;
}
export interface ExtractedSceneProps extends FrameProps {
  /** Public folder containing the supplied images, fonts and source assets. */
  assetBase?: string;
  logoSrc?: string;
  media?: Record<string, string>;
  /** Exact native text replacements preserve the surrounding animated structure. */
  text?: Record<string, string>;
  /** Content slots are React text, never executable HTML. */
  content?: SceneContent;
  /** Structured source data such as TOOLS, ANSWER, ROWS or PARAS. */
  data?: Record<string, unknown>;
  timeScale?: number;
  offsetSeconds?: number;
  /** Used by FilmSequence to share its native 1920 × 1080 surface. */
  embedded?: boolean;
}
interface Tree {
  tag: string;
  key: number;
  props: Record<string, unknown>;
  children: (Tree | string)[];
}
interface Definition {
  id: string;
  group: string;
  name: string;
  variables: Record<string, string>;
  aux: Record<string, unknown>;
  css: string;
  tree: Tree;
  bindings: Record<string, number[]>;
  source: string;
  sourceSha256: string;
  root: boolean;
}
export const sceneDefinitions = rawDefinitions as unknown as Record<string, Definition>;
// The Geist fonts load from the Better Frames site, which allows cross-origin use.
// To serve them yourself, copy film-assets/launch/assets/fonts/ and pass assetBase.
const ASSET_BASE = "https://www.betterframes.dev/film-assets";
const selector = (s: string) => s.replace(/#([A-Za-z][\w-]*)/g, '[data-scene-id="$1"]');
const assetUrl = (value: string, base: string, group: string) =>
  value.replace(/(?<![\w/])assets\//g, `${base.replace(/\/$/, "")}/${group}/assets/`);
const patchHTML = (html: string, base: string, group: string) =>
  assetUrl(html, base, group).replace(/\bid=(['"])(.*?)\1/g, 'data-scene-id="$2"');
function nativeDocument(root: HTMLElement, base: string, group: string) {
  const normalize = () =>
    root.querySelectorAll("[id],[data-scene-id]").forEach((el) => {
      const id = el.getAttribute("data-scene-id") || el.getAttribute("id")!;
      el.setAttribute("data-scene-id", id);
      el.removeAttribute("id");
      if (!Object.hasOwn(el, "id")) {
        Object.defineProperty(el, "id", {
          configurable: true,
          get: () => el.getAttribute("data-scene-id") || "",
          set: (value) => el.setAttribute("data-scene-id", String(value)),
        });
      }
    });
  const queryAll = (s: string) => {
    normalize();
    return Array.from(root.querySelectorAll(selector(s)));
  };
  const prepare = (el: HTMLElement) => {
    Object.defineProperty(el, "id", {
      configurable: true,
      get: () => el.getAttribute("data-scene-id") || "",
      set: (value) => el.setAttribute("data-scene-id", String(value)),
    });
    const descriptor = Object.getOwnPropertyDescriptor(Element.prototype, "innerHTML")!;
    Object.defineProperty(el, "innerHTML", {
      configurable: true,
      get: () => descriptor.get!.call(el),
      set: (value) => descriptor.set!.call(el, patchHTML(String(value), base, group)),
    });
    return el;
  };
  return {
    queryAll,
    document: {
      getElementById: (id: string) => queryAll("#" + id)[0] || null,
      querySelector: (s: string) => queryAll(s)[0] || null,
      querySelectorAll: queryAll,
      createElement: (tag: string) => prepare(document.createElement(tag)),
      createElementNS: (ns: string, tag: string) => document.createElementNS(ns, tag),
      createTextNode: (text: string) => document.createTextNode(text),
    },
    normalize,
  };
}
function scopedEngine(queryAll: (s: string) => Element[]) {
  const target = (value: unknown): unknown =>
    typeof value === "string"
      ? queryAll(value)
      : Array.isArray(value)
      ? value.flatMap((v) => target(v))
      : value;
  const wrap = (timeline: gsap.core.Timeline): gsap.core.Timeline =>
    new Proxy(timeline, {
      get(object, key) {
        const v = Reflect.get(object, key);
        if (typeof v !== "function") return v;
        return (...args: unknown[]) => {
          if (["to", "from", "fromTo", "set"].includes(String(key))) args[0] = target(args[0]);
          const result = v.apply(object, args);
          return result === object ? wrap(object) : result;
        };
      },
    });
  return {
    ...gsap,
    timeline: (options: gsap.TimelineVars) => wrap(gsap.timeline(options)),
    set: (targets: unknown, vars: gsap.TweenVars) =>
      gsap.set(target(targets) as gsap.TweenTarget, vars),
  };
}
function childrenWithText(text: string): ReactNode[] {
  return text.split("\n").flatMap((line, i) =>
    i ? [createElement("br", { key: "br" + i }), line] : [line]
  );
}
function renderTree(
  node: Tree | string,
  definition: Definition,
  props: ExtractedSceneProps,
  slots: Map<number, [string, string]>,
  mounts?: Record<string, ReactNode>,
): ReactNode {
  if (typeof node === "string") return props.text?.[node] ?? node;
  const attrs = { ...node.props, key: node.key } as Record<string, unknown>;
  if (attrs.id) {
    attrs["data-scene-id"] = attrs.id;
    delete attrs.id;
  }
  if (typeof attrs.src === "string") {
    const original = attrs.src;
    attrs.src = props.media?.[original] ??
      (props.logoSrc && original.endsWith("logo.png")
        ? props.logoSrc
        : assetUrl(original, props.assetBase || ASSET_BASE, definition.group));
  }
  if (typeof attrs.href === "string" && attrs.href.startsWith("assets/")) {
    attrs.href = assetUrl(attrs.href, props.assetBase || ASSET_BASE, definition.group);
  }
  let children: ReactNode[] = mounts && String(node.props.id) in mounts
    ? [mounts[String(node.props.id)]]
    : node.children.map((n) => renderTree(n, definition, props, slots, mounts));
  const slot = slots.get(node.key);
  if (slot) {
    if (slot[0] === "command") {
      const isChar = (n: Tree | string) =>
        typeof n !== "string" && String(n.props.className || "").split(" ").includes("ch");
      const first = node.children.findIndex(isChar);
      let inserted = false;
      children = node.children.flatMap((n) => {
        if (isChar(n)) {
          if (inserted) return [];
          inserted = true;
          return Array.from(slot[1]).map((c, j) =>
            createElement("span", {
              className: "ch",
              key: `typed-${j}`,
              style: { display: "none" },
            }, c)
          );
        }
        return [renderTree(n, definition, props, slots, mounts)];
      });
      if (first < 0) children = childrenWithText(slot[1]);
    } else {
      children = childrenWithText(slot[1]);
      if (slot[0] === "headline") {
        attrs.style = { ...(attrs.style as CSSProperties || {}), opacity: 1 };
      }
    }
  }
  return createElement(node.tag, attrs, ...children);
}
const brandVariables = (brand?: Partial<Brand>): Record<string, string> =>
  brand
    ? Object.fromEntries(
      Object.entries({
        "--paper": brand.background,
        "--raised": brand.surface,
        "--raised-2": brand.surface,
        "--ink": brand.foreground,
        "--accent": brand.accent,
      }).filter((p): p is [string, string] => p[1] !== undefined),
    )
    : {};
export function SceneSurface(
  { children, className, style, label = "React film scene" }: {
    children: ReactNode;
    className?: string;
    style?: CSSProperties;
    label?: string;
  },
) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 1920 1080"
      role="img"
      aria-label={label}
      className={className}
      style={{ display: "block", width: "100%", height: "auto", aspectRatio: "16 / 9", ...style }}
    >
      <foreignObject width="1920" height="1080">{children}</foreignObject>
    </svg>
  );
}
export function NativeScene(
  { scene, children, mounts, ...props }: ExtractedSceneProps & {
    scene: string;
    children?: ReactNode;
    mounts?: Record<string, ReactNode>;
  },
) {
  const definition = sceneDefinitions[scene];
  if (!definition) throw new Error(`Unknown film scene ${scene}`);
  const root = useRef<HTMLDivElement>(null),
    timeline = useRef<gsap.core.Timeline | null>(null),
    id = useId().replace(/[^\w]/g, "");
  const signature = JSON.stringify([
    scene,
    props.content,
    props.data,
    props.assetBase,
    props.logoSrc,
    props.media,
    props.text,
  ]);
  const slots = useMemo(() => {
    const map = new Map<number, [string, string]>();
    for (const [name, value] of Object.entries(props.content || {})) {
      if (value === undefined) continue;
      for (
        const key of (definition.bindings[name] || []).slice(0, name === "label" ? 1 : undefined)
      ) map.set(key, [name, value]);
    }
    return map;
  }, [signature, definition]);
  const scope = `[data-film-instance="${id}"]`;
  const css = assetUrl(definition.css, props.assetBase || ASSET_BASE, definition.group)
    .replaceAll("__SCOPE__", scope);
  const time = seconds(props.frame, props.fps) * (props.timeScale ?? 1) +
    (props.offsetSeconds ?? 0);
  useLayoutEffect(() => {
    const element = root.current!;
    const initialNodes = new Set(element.querySelectorAll("*"));
    const local = nativeDocument(element, props.assetBase || ASSET_BASE, definition.group);
    const engine = scopedEngine(local.queryAll),
      ownWindow = { __timelines: {} as Record<string, gsap.core.Timeline>, ...definition.aux };
    const context = gsap.context(() => {
      const program = (programs as Record<
        string,
        (document: unknown, gsap: unknown, window: unknown, props: unknown) => gsap.core.Timeline
      >)[scene];
      const escape = (v: unknown): unknown =>
        typeof v === "string"
          ? v.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll(
            '"',
            "&quot;",
          ).replaceAll("'", "&#39;")
          : Array.isArray(v)
          ? v.map(escape)
          : v && typeof v === "object"
          ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, escape(x)]))
          : v;
      const data = Object.fromEntries(
        Object.entries(props.data || {}).map((
          [k, v],
        ) => [k, ["TOOLS", "ROWS", "LINES"].includes(k) ? escape(v) : v]),
      );
      timeline.current = program(local.document, engine, ownWindow, { ...props, data });
      local.normalize();
    });
    element.dataset.sceneReady = "true";
    return () => {
      context.revert();
      element.querySelectorAll("*").forEach((node) => {
        if (!initialNodes.has(node)) node.remove();
      });
      timeline.current = null;
      delete element.dataset.sceneReady;
    };
  }, [signature, definition]);
  useLayoutEffect(() => {
    if (timeline.current) {
      timeline.current.totalTime(0, false);
      timeline.current.totalTime(Math.max(0, time), false);
    }
  }, [time, signature]);
  const content = (
    <div
      key={signature}
      data-film-instance={id}
      data-film-scene={scene}
      ref={root}
      style={{
        ...definition.variables,
        ...brandVariables(props.brand),
        width: 1920,
        height: 1080,
        position: "relative",
        overflow: "hidden",
        fontFamily: props.brand?.fontFamily || "Geist, sans-serif",
        color: props.brand?.foreground || definition.variables["--ink"],
        background: props.embedded
          ? "transparent"
          : props.brand?.background || definition.variables["--paper"],
      } as CSSProperties}
    >
      <style>{`${scope},${scope} *{box-sizing:border-box;margin:0;padding:0}${css}`}</style>
      {renderTree(definition.tree, definition, props, slots, mounts)}
      {children}
    </div>
  );
  return props.embedded
    ? content
    : (
      <SceneSurface label={scene} className={props.className} style={props.style}>
        {content}
      </SceneSurface>
    );
}
