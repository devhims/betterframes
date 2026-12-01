// ../video-components/3d-voxel-logo-assembly.jsx
import { createElement } from "react";

// ../video-components/src/three/VoxelAssembly.tsx
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";

// ../video-components/src/three/runtime.tsx
import { useLayoutEffect, useRef, useState } from "react";
import * as THREE from "three";

// ../video-components/src/shared.tsx
import { jsx, jsxs } from "react/jsx-runtime";
var paper = { background: "#eee8dc", foreground: "#252522", surface: "#faf7f0", accent: "#b96846", fontFamily: "Arial, sans-serif" };
var brandOf = (brand) => ({ ...paper, ...brand });
var clamp = (value, min = 0, max = 1) => Math.min(max, Math.max(min, value));
function seconds(frame, fps2 = 30) {
  if (!Number.isFinite(frame) || !Number.isFinite(fps2) || fps2 <= 0) throw new Error("frame must be finite and fps must be positive.");
  return Math.max(0, frame) / fps2;
}
var progress = (time, start, end) => end <= start ? Number(time >= end) : clamp((time - start) / (end - start));

// ../video-components/src/three/runtime.tsx
import { jsx as jsx2, jsxs as jsxs2 } from "react/jsx-runtime";
function ThreeSurface({ p, title, signature, build, pixelRatio = 1.5, overlay, canvasStyle }) {
  const canvas = useRef(null), world = useRef(null), time = useRef(0), [error, setError] = useState("");
  time.current = seconds(p.frame, p.fps);
  const b = brandOf(p.brand), brandKey = JSON.stringify(b);
  useLayoutEffect(() => {
    const el = canvas.current;
    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({ canvas: el, antialias: true, preserveDrawingBuffer: true });
    } catch {
      setError("This 3D preview needs WebGL.");
      return;
    }
    setError("");
    renderer.setPixelRatio(pixelRatio);
    renderer.setSize(960, 540, false);
    renderer.setClearColor(b.background);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFShadowMap;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.1;
    let disposed = false, pending = 0;
    const textures = [];
    const seek = (t) => {
      if (disposed) return;
      model.update(t);
      renderer.render(model.scene, model.camera);
      el.dataset.frame = String(t);
      el.dataset.sceneReady = pending ? "loading" : "true";
    };
    const texture = (url) => {
      pending++;
      const tex = new THREE.TextureLoader().load(url, () => {
        pending--;
        if (disposed) tex.dispose();
        else seek(time.current);
      }, void 0, () => {
        pending--;
        if (!disposed) {
          el.dataset.assetError = url;
          seek(time.current);
        }
      });
      tex.colorSpace = THREE.SRGBColorSpace;
      textures.push(tex);
      return tex;
    };
    const model = build(b, texture);
    world.current = { seek };
    seek(time.current);
    return () => {
      disposed = true;
      world.current = null;
      model.scene.traverse((o) => {
        const mesh = o;
        mesh.geometry?.dispose();
        const materials = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
        for (const material of materials) material?.dispose();
      });
      textures.forEach((t) => t.dispose());
      renderer.resetState();
      renderer.dispose();
      // StrictMode and prop changes mount again on this same canvas, so release the
      // WebGL context only once the canvas has left the page.
      setTimeout(() => { if (!el.isConnected) renderer.forceContextLoss(); });
      delete el.dataset.sceneReady;
    };
  }, [signature, brandKey, pixelRatio]);
  useLayoutEffect(() => {
    world.current?.seek(time.current);
  }, [p.frame, p.fps, signature, brandKey]);
  return /* @__PURE__ */ jsxs2("div", { className: p.className, role: "img", "aria-label": title, "data-three-scene": true, style: { position: "relative", width: "100%", aspectRatio: "16/9", overflow: "hidden", background: b.background, ...p.style }, children: [
    /* @__PURE__ */ jsx2("canvas", { ref: canvas, style: { display: "block", width: "100%", height: "100%", ...canvasStyle } }, signature + brandKey + pixelRatio),
    error ? /* @__PURE__ */ jsx2("p", { role: "status", children: error }) : overlay || /* @__PURE__ */ jsx2("div", { style: { position: "absolute", left: "5%", bottom: "6%", color: b.foreground, fontFamily: b.fontFamily, fontSize: "clamp(12px,2.5vw,24px)", pointerEvents: "none" }, children: title })
  ] });
}
function environment(b) {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(b.background);
  scene.fog = new THREE.Fog(b.background, 24, 55);
  scene.add(new THREE.HemisphereLight("#ffffff", b.background, 2.6));
  const sun = new THREE.DirectionalLight("#ffffff", 3.5);
  sun.position.set(-8, 14, 9);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  Object.assign(sun.shadow.camera, { left: -16, right: 16, top: 16, bottom: -16, near: 0.1, far: 50 });
  sun.shadow.bias = -1e-3;
  scene.add(sun);
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(120, 120), new THREE.MeshStandardMaterial({ color: b.background, roughness: 0.9 }));
  ground.rotation.x = -Math.PI / 2;
  ground.position.y = -0.07;
  ground.receiveShadow = true;
  scene.add(ground);
  const camera = new THREE.PerspectiveCamera(38, 16 / 9, 0.1, 120);
  return { scene, camera };
}
function block(geometry, material, x, y, z) {
  const mesh = new THREE.Mesh(geometry, material);
  mesh.position.set(x, y, z);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

// ../video-components/src/three/VoxelAssembly.tsx
import { jsx as jsx3 } from "react/jsx-runtime";
function VoxelAssembly(p) {
  const { title = "Small pieces. One story.", pattern, assembleAt = 0.2, assembleDuration = 2.2, spread = 5, turn = 0.6 } = p;
  return /* @__PURE__ */ jsx3(ThreeSurface, { p, title, signature: JSON.stringify([pattern, assembleAt, assembleDuration, spread, turn]), build: (b) => {
    const { scene, camera } = environment(b), group = new THREE.Group();
    scene.add(group);
    const geo = new RoundedBoxGeometry(0.48, 0.48, 0.48, 2, 0.035), mat = new THREE.MeshStandardMaterial({ color: b.accent, roughness: 0.28 });
    const cells = [];
    pattern.slice(0, 18).forEach((row, y) => Array.from(row).slice(0, 24).forEach((char, x) => {
      if (char === "0" || char === " " || char === ".") return;
      const mesh = block(geo, mat, 0, 0, 0);
      group.add(mesh);
      cells.push({ mesh, x: (x - (row.length - 1) / 2) * 0.52, y: (pattern.length - y) * 0.52, z: 0, i: cells.length });
    }));
    return { scene, camera, update: (t) => {
      for (const c of cells) {
        const a = 1 - (1 - progress(t, assembleAt + c.i * 6e-3, assembleAt + assembleDuration + c.i * 6e-3)) ** 3;
        const hash = c.i * 2.399963;
        c.mesh.position.set(c.x + Math.cos(hash) * spread * (1 - a), c.y + Math.sin(hash * 0.7) * spread * (1 - a), Math.sin(hash) * spread * (1 - a));
        c.mesh.rotation.set((1 - a) * hash, (1 - a) * hash * 0.3, 0);
        c.mesh.scale.setScalar(0.7 + 0.3 * a);
      }
      group.rotation.y = turn * (progress(t, 0, 4) - 0.5);
      camera.position.set(6, 5.2, 12);
      camera.lookAt(0, Math.max(1.7, pattern.length * 0.24), 0);
    } };
  } });
}

// ../video-components/3d-voxel-logo-assembly.jsx
var defaults = {
  "title": "Voxel assembly",
  "pattern": [
    "1111111",
    "1000001",
    "1010001",
    "1011001",
    "1011101",
    "1011001",
    "1010001",
    "1000001",
    "1111111"
  ],
  "assembleAt": 0.2,
  "assembleDuration": 2.2,
  "spread": 5,
  "turn": 0.7,
  "brand": {
    "background": "#11100f",
    "surface": "#22201e",
    "foreground": "#f5f3ef",
    "accent": "#8c949d",
    "fontFamily": "Arial, sans-serif"
  }
};
var fps = 30;
var frames = 180;
function Clip({ frame = 0, ...props }) {
  return createElement(VoxelAssembly, { fps, ...defaults, ...props, frame });
}
export {
  Clip as default,
  defaults,
  fps,
  frames
};
