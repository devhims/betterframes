// Adapted from the vgpu "Liquid Layout" example (https://vgpu.sh/examples/liquid-layout, MIT, Vercel Labs).
// Type annotations and comments were stripped when converting from TypeScript; see the original for notes.
// Glass corner radius for a shape of this size (from the example's layout store).
function cornerRadius(width, height) {
  return Math.round(Math.min(22, Math.max(10, Math.min(width, height) * 0.09)));
}
const MAX_PRIMS = 32;
const PRIM_FLOATS = 16;
const K_REST = 6;
const K_MOVING = 28;
const K_DRAG = 30;
const REACH_SIZE = 120;
const STRETCH_MAX = 0.3;
const JELLY_OMEGA = 2 * Math.PI * 3;
const JELLY_DAMPING = 0.3;
const STRAIN_LIMIT = 0.42;
const SIZE_KICK = 0.35;
const LAG_SECONDS = 0.012;
const LAG_LIMIT = 18;
const ENTER_TOTAL = 1.1;
const ENTER_STAGGER = 0.06;
const ENTER_SWELL = 0.5;
const GROW_OMEGA = 2 * Math.PI * 1.1;
const GROW_DAMPING = 0.62;
// Better Frames soft entrance (film pages): shapes open from nearly full size on a
// critically damped spring, so they settle without overshoot, and glow less as they open.
const SOFT_OPEN_FROM = 0.99;
const SOFT_GROW_DAMPING = 1;
const SOFT_ENTER_GLOW = 0.35;
// On the same pages, a shape that resizes or moves (a panel switching views) stretches
// and settles without wobbling.
const SOFT_JELLY_DAMPING = 0.85;
const MAX_EXITS = 9;
const HOLD_START = 4;
const LIFT_TAU = 0.06;
const DRAG_MELT = 0.25;
const MELT_SHRINK = 0.08;
const MELT_OMEGA = 2 * Math.PI * 5;
const MELT_DAMPING = 0.55;
const WOBBLE = 0;
const PANEL_WOBBLE = 0;
const CALM_FLOW = 0.2;
function createDynamics(options) {
  const settings = { ...options };
  const motionAmount = settings.gentleMotion ? 0.3 : 1;
  const reflectionA = new Float32Array(4);
  const reflectionB = new Float32Array(4);
  const blobs = /* @__PURE__ */ new Map();
  const exits: {hue:number; cx:number; cy:number; hw:number; hh:number; corner:number; rotation:number; energy:number; calm:boolean; age:number; grow:number; growVelocity:number}[] = [];
  const data = new Float32Array(MAX_PRIMS * PRIM_FLOATS);
  let count = 0;
  let flow = 0;
  const push = () => count < MAX_PRIMS ? count++ : -1;
  function rect(prim) {
    const { hw, hh, strain = [0, 0, 0], rotation = 0 } = prim;
    if (hw <= 0.5 || hh <= 0.5) return;
    const i = push();
    if (i < 0) return;
    const a = 1 + strain[0];
    const b = strain[1];
    const d = 1 + strain[2];
    const det = a * d - b * b;
    const inv00 = d / det;
    const inv01 = -b / det;
    const inv11 = a / det;
    const c = Math.cos(rotation);
    const s = Math.sin(rotation);
    const m00 = c * inv00 + s * inv01;
    const m01 = c * inv01 + s * inv11;
    const m10 = -s * inv00 + c * inv01;
    const m11 = -s * inv01 + c * inv11;
    const mean = (a + d) / 2;
    const spread = Math.hypot((a - d) / 2, b);
    const distScale = Math.max(0.2, mean - spread);
    const o = i * PRIM_FLOATS;
    data[o] = prim.cx;
    data[o + 1] = prim.cy;
    data[o + 2] = hw;
    data[o + 3] = hh;
    data[o + 4] = Math.min(prim.corner, hw, hh);
    data[o + 5] = Math.max(1, prim.k * settings.smoothness);
    data[o + 6] = prim.layer === "panel" ? 2 : 0;
    data[o + 7] = prim.hue;
    data[o + 8] = m00;
    data[o + 9] = m01;
    data[o + 10] = m10;
    data[o + 11] = m11;
    data[o + 12] = prim.erode ?? 0;
    data[o + 13] = prim.energy;
    data[o + 14] = distScale;
    data[o + 15] = wobbleCode(prim.seed ?? 0, prim.wobble ?? 0);
  }
  function createBlob(sample) {
    return {
      id: sample.id,
      seed: hashString(sample.id),
      layer: sample.layer,
      hue: sample.hue,
      cx: sample.cx,
      cy: sample.cy,
      hw: sample.hw,
      hh: sample.hh,
      rotation: sample.rotation,
      vx: 0,
      vy: 0,
      vw: 0,
      vh: 0,
      energy: 0,
      hover: 0,
      highlight: 0,
      melt: 0,
      meltVelocity: 0,
      lift: sample.lifted ? 1 : 0,
      strain: [0, 0, 0],
      strainVelocity: [0, 0, 0],
      enter: 0,
      grow: 0,
      growVelocity: 0,
      offsetX: sample.offsetX,
      offsetY: sample.offsetY,
      scale: sample.scale,
      seen: true
    };
  }
  function startExit(blob) {
    const entered = blob.enter === Infinity;
    const grow = entered ? 1 : blob.grow;
    if (grow < 0.05) return;
    if (exits.length >= MAX_EXITS) exits.shift();
    exits.push({
      hue: blob.hue,
      cx: blob.cx,
      cy: blob.cy,
      hw: blob.hw,
      hh: blob.hh,
      corner: cornerRadius(2 * blob.hw, 2 * blob.hh),
      rotation: blob.rotation,
      energy: blob.energy,
      calm: settings.reducedMotion,
      age: 0,
      grow,
      growVelocity: entered ? 0 : blob.growVelocity
    });
  }
  function stepKinematics(blob, sample, dt, teleport) {
    const rawVx = (sample.cx - blob.cx) / dt;
    const rawVy = (sample.cy - blob.cy) / dt;
    const rawVw = (sample.hw - blob.hw) / dt;
    const rawVh = (sample.hh - blob.hh) / dt;
    const previousVw = blob.vw;
    const previousVh = blob.vh;
    if (teleport) {
      blob.vx = blob.vy = blob.vw = blob.vh = 0;
    } else {
      const follow = 1 - Math.exp(-dt / 0.035);
      blob.vx += (rawVx - blob.vx) * follow;
      blob.vy += (rawVy - blob.vy) * follow;
      blob.vw += (rawVw - blob.vw) * follow;
      blob.vh += (rawVh - blob.vh) * follow;
    }
    blob.cx = sample.cx;
    blob.cy = sample.cy;
    blob.hw = sample.hw;
    blob.hh = sample.hh;
    blob.rotation = sample.rotation;
    blob.layer = sample.layer;
    blob.hue = sample.hue;
    blob.offsetX = sample.offsetX;
    blob.offsetY = sample.offsetY;
    blob.scale = sample.scale;
    const liftTarget = sample.lifted ? 1 : 0;
    blob.lift = teleport ? liftTarget : blob.lift + (liftTarget - blob.lift) * (1 - Math.exp(-dt / LIFT_TAU));
    if (Math.abs(liftTarget - blob.lift) < 0.01) blob.lift = liftTarget;
    const speed = Math.hypot(blob.vx, blob.vy) + 0.6 * (Math.abs(blob.vw) + Math.abs(blob.vh));
    const target = 1 - Math.exp(-speed / 700);
    const tau = target > blob.energy ? 0.05 : 0.45;
    blob.energy += (target - blob.energy) * (1 - Math.exp(-dt / tau));
    blob.hover += ((sample.hovered ? 1 : 0) - blob.hover) * (1 - Math.exp(-dt / 0.12));
    blob.highlight += ((sample.cardHighlight ? 1 : 0) - blob.highlight) * (1 - Math.exp(-dt / 0.085));
    const held = isHeld(blob);
    if (settings.reducedMotion) {
      blob.strain = [0, 0, 0];
      blob.strainVelocity = [0, 0, 0];
      blob.melt = 0;
      blob.meltVelocity = 0;
      return;
    }
    const meltTarget = teleport ? 0 : motionAmount * smoothstep(120, 1e3, Math.hypot(blob.vx, blob.vy)) * (held ? DRAG_MELT : 1);
    const meltAccel = MELT_OMEGA * MELT_OMEGA * (meltTarget - blob.melt) - 2 * MELT_DAMPING * MELT_OMEGA * blob.meltVelocity;
    blob.meltVelocity += meltAccel * dt;
    blob.melt = clamp(blob.melt + blob.meltVelocity * dt, -0.12, 1.2);
    const moveSpeed = Math.hypot(blob.vx, blob.vy);
    let target00 = 0;
    let target01 = 0;
    let target11 = 0;
    if (moveSpeed > 1) {
      const amount = motionAmount * STRETCH_MAX * (1 - Math.exp(-moveSpeed / 1600));
      const dx = blob.vx / moveSpeed;
      const dy = blob.vy / moveSpeed;
      const squeeze = 0.35 * amount;
      target00 = amount * dx * dx - squeeze * dy * dy;
      target01 = (amount + squeeze) * dx * dy;
      target11 = amount * dy * dy - squeeze * dx * dx;
    }
    const kickX = teleport ? 0 : -(blob.vw - previousVw) / dt / Math.max(40, blob.hw) * SIZE_KICK;
    const kickY = teleport ? 0 : -(blob.vh - previousVh) / dt / Math.max(40, blob.hh) * SIZE_KICK;
    const targets = [target00, target01, target11];
    const kicks = [kickX * motionAmount, 0, kickY * motionAmount];
    const omega2 = JELLY_OMEGA * JELLY_OMEGA;
    const damping = 2 * (settings.softEntrance ? SOFT_JELLY_DAMPING : JELLY_DAMPING) * JELLY_OMEGA;
    for (let c = 0; c < 3; c++) {
      const accel = omega2 * (targets[c] - blob.strain[c]) - damping * blob.strainVelocity[c] + kicks[c];
      blob.strainVelocity[c] = blob.strainVelocity[c] + accel * dt;
      blob.strain[c] = clamp(blob.strain[c] + blob.strainVelocity[c] * dt, -STRAIN_LIMIT, STRAIN_LIMIT);
    }
  }
  function isHeld(blob) {
    return blob.layer === "grid" && blob.enter === Infinity && Math.hypot(blob.offsetX, blob.offsetY) > HOLD_START;
  }
  function wobbleOf(blob) {
    const size = clamp(Math.min(blob.hw, blob.hh) / REACH_SIZE, 0.5, 1.2);
    return (blob.layer === "panel" ? PANEL_WOBBLE : WOBBLE * size) * (1 - 0.6 * clamp(blob.melt, 0, 1));
  }
  function emitBlob(blob, dt) {
    const corner = cornerRadius(2 * blob.hw, 2 * blob.hh);
    const hover = blob.hover * 0.55;
    const energy = Math.max(blob.energy, hover);
    const reach = clamp(blob.melt, 0, 1) * clamp(Math.min(blob.hw, blob.hh) / REACH_SIZE, 0.55, 1);
    let k = K_REST + K_MOVING * reach * reach;
    if (isHeld(blob)) k = Math.max(k, K_DRAG * smoothstep(HOLD_START, 40, Math.hypot(blob.offsetX, blob.offsetY)));
    if (blob.enter !== Infinity) {
      emitEntering(blob, corner, k, energy, dt);
      return;
    }
    const lagX = clamp(-blob.vx * LAG_SECONDS, -LAG_LIMIT, LAG_LIMIT) * motionAmount;
    const lagY = clamp(-blob.vy * LAG_SECONDS, -LAG_LIMIT, LAG_LIMIT) * motionAmount;
    const melt = blob.melt;
    const size = 1 - MELT_SHRINK * melt;
    const hw = blob.hw * size;
    const hh = blob.hh * size;
    const round = smoothstep(0, 0.75, melt);
    const body = (layer) => rect({
      cx: blob.cx + (settings.reducedMotion ? 0 : lagX),
      cy: blob.cy + (settings.reducedMotion ? 0 : lagY),
      hw,
      hh,
      corner: corner + (0.6 * Math.min(hw, hh) - corner) * round,
      k,
      layer,
      hue: blob.hue,
      energy,
      rotation: blob.rotation,
      strain: blob.strain,
      wobble: wobbleOf(blob),
      seed: blob.seed
    });
    if (blob.lift < 1) body("grid");
    if (blob.lift > 0) body("panel");
  }
  function emitEntering(blob, corner, k, energy, dt) {
    const t = blob.enter;
    if (t < 0) return;
    if (settings.reducedMotion) {
      const grow = smoothstep(0, 0.35, t);
      blob.grow = grow;
      if (t >= 0.35) blob.enter = Infinity;
      rect({
        cx: blob.cx,
        cy: blob.cy,
        hw: blob.hw,
        hh: blob.hh,
        corner,
        k,
        layer: blob.layer,
        hue: blob.hue,
        energy,
        rotation: blob.rotation,
        erode: (1 - grow) * 22,
        wobble: wobbleOf(blob) * grow,
        seed: blob.seed
      });
      return;
    }
    const soft = settings.softEntrance;
    const damping = soft ? SOFT_GROW_DAMPING : GROW_DAMPING;
    const accel = GROW_OMEGA * GROW_OMEGA * (1 - blob.grow) - 2 * damping * GROW_OMEGA * blob.growVelocity;
    blob.growVelocity += accel * dt;
    blob.grow += blob.growVelocity * dt;
    rect({
      cx: blob.cx,
      cy: blob.cy,
      ...opening(blob.hw, blob.hh, corner, soft ? SOFT_OPEN_FROM + (1 - SOFT_OPEN_FROM) * blob.grow
        : settings.gentleMotion ? 0.94 + 0.06 * blob.grow : blob.grow),
      k,
      layer: blob.layer,
      hue: blob.hue,
      energy: Math.max(energy, (1 - clamp(blob.grow, 0, 1)) * (soft ? SOFT_ENTER_GLOW : 1)),
      rotation: blob.rotation,
      strain: blob.strain
    });
    if (t >= ENTER_TOTAL && Math.abs(blob.grow - 1) < 0.01 && Math.abs(blob.growVelocity) < 0.05) {
      blob.enter = Infinity;
      blob.grow = 1;
    }
  }
  function emitExit(exit, dt) {
    exit.age += dt;
    if (exit.calm) {
      const u = smoothstep(0, 0.45, exit.age);
      rect({
        cx: exit.cx,
        cy: exit.cy,
        hw: exit.hw,
        hh: exit.hh,
        corner: exit.corner,
        k: K_REST,
        layer: "grid",
        hue: exit.hue,
        energy: 0,
        erode: u * Math.min(exit.hw, exit.hh) * 1.05
      });
      return exit.age < 0.45;
    }
    const accel = -GROW_OMEGA * GROW_OMEGA * exit.grow - 2 * GROW_DAMPING * GROW_OMEGA * exit.growVelocity;
    exit.growVelocity += accel * dt;
    exit.grow += exit.growVelocity * dt;
    if (exit.grow <= 0) return false;
    rect({
      cx: exit.cx,
      cy: exit.cy,
      ...opening(exit.hw, exit.hh, exit.corner, exit.grow),
      k: K_REST,
      layer: "grid",
      hue: exit.hue,
      energy: Math.max(exit.energy, 1 - clamp(exit.grow, 0, 1)),
      rotation: exit.rotation
    });
    return true;
  }
  return {
    setOptions(next) {
      Object.assign(settings, next);
    },
    /**
     * Advances by `dt` seconds. `viewport` is the canvas size in CSS px; pass
     * `teleport` when every card moved for a reason other than animation.
     */
    update(samples, dt, viewport, teleport = false) {
      const step = clamp(dt, 1 / 1e3, 1 / 20);
      flow += step * (settings.reducedMotion ? CALM_FLOW : 1);
      const jump = 0.5 * Math.max(viewport[0], viewport[1]);
      for (const blob of blobs.values()) blob.seen = false;
      const entering: ReturnType<typeof createBlob>[] = [];
      for (const sample of samples) {
        if (!sample.present) continue;
        let blob = blobs.get(sample.id);
        if (!blob) {
          blob = createBlob(sample);
          blobs.set(sample.id, blob);
          // Better Frames: a shape that has entered before comes back fully formed.
          if (sample.instant) {
            blob.enter = Infinity;
            blob.grow = 1;
          } else entering.push(blob);
          continue;
        }
        blob.seen = true;
        const moved = Math.hypot(sample.cx - blob.cx, sample.cy - blob.cy);
        stepKinematics(blob, sample, step, teleport || moved > jump);
        if (blob.enter !== Infinity) blob.enter += step;
      }
      entering.sort((a, b) => a.cy - b.cy || a.cx - b.cx);
      entering.forEach((blob, rank) => {
        blob.enter = settings.gentleMotion ? 0 : -rank * ENTER_STAGGER;
      });
      for (const [id, blob] of blobs) {
        if (blob.seen) continue;
        blobs.delete(id);
        // Better Frames: with gentle motion the glass leaves with its element. The exit
        // collapses each shape into a shrinking circle where the element used to be, which
        // reads as stray circles when a whole layout swaps, such as grid to list view.
        if (!settings.gentleMotion) startExit(blob);
      }
      count = 0;
      reflectionA.fill(0);
      reflectionB.fill(0);
      let panelHue = 0;
      let panelEnergy = 0;
      let panelLift = 0;
      let minCorner = Number.POSITIVE_INFINITY;
      for (const blob of blobs.values()) {
        minCorner = Math.min(minCorner, cornerRadius(2 * blob.hw, 2 * blob.hh));
        emitBlob(blob, step);
        // Retain both sides of a hover handoff so one rim can fade as the next lights.
        if (blob.highlight > 0.005 && blob.highlight > reflectionB[3]) {
          let slot = reflectionB;
          if (blob.highlight > reflectionA[3]) {
            reflectionB.set(reflectionA);
            slot = reflectionA;
          }
          slot[0] = blob.cx - blob.hw;
          slot[1] = blob.cy - blob.hh;
          slot[2] = Math.min(150, blob.hw, blob.hh);
          slot[3] = blob.highlight;
        }
        if (blob.lift > panelLift) {
          panelLift = blob.lift;
          panelHue = blob.hue;
          panelEnergy = Math.max(blob.energy, blob.hover * 0.55);
        }
      }
      for (let i = exits.length - 1; i >= 0; i--) {
        if (!emitExit(exits[i], step)) exits.splice(i, 1);
      }
      return { data, count, flow, panelHue, panelEnergy, panelLift, minCorner, reflectionA, reflectionB };
    }
  };
}
function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}
function smoothstep(edge0, edge1, value) {
  const t = clamp((value - edge0) / (edge1 - edge0), 0, 1);
  return t * t * (3 - 2 * t);
}
function opening(hw, hh, corner, grow) {
  const short = Math.min(hw, hh);
  const long = Math.max(hw, hh);
  const radius = Math.max(0, grow) * (long + Math.max(0, short - corner));
  const swell = 1 + ENTER_SWELL * Math.max(0, grow - 1);
  return {
    hw: Math.min(radius, hw) * swell,
    hh: Math.min(radius, hh) * swell,
    // While the circle is smaller than the card the rect clamps this to its
    // half-size, so it stays round.
    corner: clamp(Math.min(radius, short) - Math.max(0, radius - long), corner, short)
  };
}
function hashString(text) {
  let hash = 2166136261;
  for (let i = 0; i < text.length; i++) hash = Math.imul(hash ^ text.charCodeAt(i), 16777619);
  return hash >>> 0;
}
function wobbleCode(seed, amplitude) {
  return seed % 64 * 16 + clamp(amplitude, 0, 15.9);
}
export {
  K_DRAG,
  K_MOVING,
  K_REST,
  MAX_PRIMS,
  PRIM_FLOATS,
  clamp,
  createDynamics,
  smoothstep
};
