import type { gsap } from "gsap";

function animateBackdrop(
  _document: unknown,
  gsap2: typeof gsap,
  window: { __timelines: Record<string, gsap.core.Timeline> },
) {
  const tl = gsap2.timeline({ paused: true });
  const BEAT = 60 / 124, BAR = 4 * BEAT;
  const PULSE = Array.from({ length: 16 }, (_, k) => 4 * k);
  PULSE.forEach((b, i) => {
    const len = (i + 1 < PULSE.length ? PULSE[i + 1] - b : 4) * BEAT;
    tl.fromTo("#bgGlow", { scale: 1.08, opacity: 1 }, {
      scale: 1,
      opacity: 0.75,
      duration: len - 0.02,
      ease: "power2.out",
      immediateRender: i === 0,
    }, 0.12 + b * BEAT);
  });
  tl.fromTo("#bgFloor", { y: 0 }, { y: 270, duration: 30.4, ease: "none" }, 0);
  [3.023, 8.83, 12.701, 16.572, 20.443, 24.314, 27.217].forEach((t, i) => {
    tl.fromTo("#flash", { opacity: 0.22 }, {
      opacity: 0,
      duration: 0.28,
      ease: "power2.out",
      immediateRender: false,
    }, t);
  });
  tl.to({}, { duration: 0.01 }, 30.39);
  window.__timelines["main"] = tl;
  tl.seek(0);
  return tl;
}

function animateTitle(
  _document: unknown,
  gsap2: typeof gsap,
  window: { __timelines: Record<string, gsap.core.Timeline> },
) {
  const tl = gsap2.timeline({ paused: true });
  tl.set("#h-stack", { y: -40, scale: 1 }, 0);
  tl.set("#h-wrap", { x: 0, opacity: 1, filter: "blur(0px)" }, 0);
  tl.fromTo("#h-logo", { opacity: 0, scale: 2.8, z: 600, filter: "blur(18px)" }, {
    opacity: 1,
    scale: 1,
    z: 0,
    filter: "blur(0px)",
    duration: 0.32,
    ease: "expo.out",
  }, 0.1);
  const dirs = [[-1, -0.35], [1, -0.35], [-1, 0.35], [1, 0.35], [-0.55, -1], [0.55, 1]];
  dirs.forEach(([dx, dy], i) => {
    tl.fromTo(
      "#h-g" + i,
      { opacity: 0.9, x: 0, y: 0, z: -40, rotationY: 0, rotationX: 0, scale: 1 },
      {
        opacity: 0,
        x: dx * 760,
        y: dy * 420,
        z: -600 - i * 80,
        rotationY: dx * 55,
        rotationX: -dy * 40,
        scale: 0.8,
        duration: 0.9,
        ease: "power3.out",
      },
      0.14 + i * 0.015,
    );
  });
  tl.to("#h-stack", { y: -250, scale: 0.62, duration: 0.45, ease: "power3.inOut" }, 0.61);
  const BEAT = 60 / 124, BT = (n: number) => 0.12 + n * BEAT;
  tl.fromTo("#h-l1", { opacity: 0, y: 70, rotationX: -60, filter: "blur(10px)" }, {
    opacity: 1,
    y: 0,
    rotationX: 0,
    filter: "blur(0px)",
    duration: 0.32,
    ease: "expo.out",
  }, BT(2) - 0.02);
  tl.fromTo("#h-l2", { opacity: 0, y: 70, rotationX: -60, filter: "blur(10px)" }, {
    opacity: 1,
    y: 0,
    rotationX: 0,
    filter: "blur(0px)",
    duration: 0.32,
    ease: "expo.out",
  }, BT(3) - 0.02);
  tl.fromTo(
    "#h-wipe",
    { scaleX: 0 },
    { scaleX: 1, duration: 0.3, ease: "power3.out" },
    BT(4) - 0.02,
  );
  tl.fromTo("#h-wrap", { scale: 1 }, {
    scale: 1.035,
    duration: BT(6) - 0.17 - 1.8,
    ease: "sine.inOut",
  }, 1.8);
  tl.to(
    "#h-wrap",
    { x: -260, opacity: 0, filter: "blur(14px)", duration: 0.16, ease: "power2.in" },
    BT(6) - 0.17,
  );
  window.__timelines["hook"] = tl;
  return tl;
}

export const programs = { "launch-sequence": animateBackdrop, "launch-hook": animateTitle };
