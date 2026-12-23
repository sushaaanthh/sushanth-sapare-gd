export interface MagneticTarget {
  zoneEl: HTMLElement;
  moverEl: HTMLElement;
  strength: number;
  halo: number;
  curX: number;
  curY: number;
  vx: number;
  vy: number;
  tx: number;
  ty: number;
}

type MouseListener = (e: MouseEvent) => void;

const SPRING_STIFFNESS = 260;
const SPRING_DAMPING = 28;
const SETTLE_EPSILON = 0.04;
const VELOCITY_EPSILON = 0.05;
const TOUCH_SUPPRESS_MS = 650;

const mouseListeners = new Set<MouseListener>();
const magneticTargets = new Set<MagneticTarget>();

let listenersAttached = false;
let rafId: number | null = null;
let lastFrameTime = 0;
let hasPointer = false;
let pointerX = -9999;
let pointerY = -9999;
let lastTouchTime = 0;

function smoothstep(t: number): number {
  const clamped = Math.max(0, Math.min(1, t));
  return clamped * clamped * (3 - 2 * clamped);
}

function resetAllTargets() {
  hasPointer = false;
  if (magneticTargets.size > 0) {
    ensureMagneticLoop();
  }
}

function handleTouchStart() {
  lastTouchTime = performance.now();
  resetAllTargets();
}

function handleMouseMove(e: MouseEvent) {
  mouseListeners.forEach((listener) => listener(e));

  if (magneticTargets.size === 0) return;

  // Ignore synthetic mousemove events fired immediately after touch input
  if (performance.now() - lastTouchTime < TOUCH_SUPPRESS_MS) {
    return;
  }

  hasPointer = true;
  pointerX = e.clientX;
  pointerY = e.clientY;
  ensureMagneticLoop();
}

function handleScroll() {
  if (magneticTargets.size > 0 && hasPointer) {
    ensureMagneticLoop();
  }
}

function syncGlobalListeners() {
  if (typeof window === "undefined") return;

  const needsListeners = mouseListeners.size > 0 || magneticTargets.size > 0;
  if (needsListeners && !listenersAttached) {
    window.addEventListener("mousemove", handleMouseMove, { passive: true });
    window.addEventListener("scroll", handleScroll, { passive: true });
    window.addEventListener("blur", resetAllTargets);
    window.addEventListener("touchstart", handleTouchStart, { passive: true });
    document.addEventListener("mouseleave", resetAllTargets);
    listenersAttached = true;
  } else if (!needsListeners && listenersAttached) {
    window.removeEventListener("mousemove", handleMouseMove);
    window.removeEventListener("scroll", handleScroll);
    window.removeEventListener("blur", resetAllTargets);
    window.removeEventListener("touchstart", handleTouchStart);
    document.removeEventListener("mouseleave", resetAllTargets);
    listenersAttached = false;
    stopMagneticLoop();
  }
}

function stopMagneticLoop() {
  if (rafId !== null) {
    cancelAnimationFrame(rafId);
    rafId = null;
  }
  lastFrameTime = 0;
}

function computeTargetOffset(
  rect: DOMRect,
  strength: number,
  halo: number
): { tx: number; ty: number } {
  if (!hasPointer || !rect.width || !rect.height) {
    return { tx: 0, ty: 0 };
  }

  const hw = rect.width * 0.5;
  const hh = rect.height * 0.5;
  const cx = rect.left + hw;
  const cy = rect.top + hh;

  const dx = pointerX - cx;
  const dy = pointerY - cy;

  const outsideX = Math.max(0, Math.abs(dx) - hw);
  const outsideY = Math.max(0, Math.abs(dy) - hh);
  const outsideDist = Math.hypot(outsideX, outsideY);

  if (outsideDist === 0) {
    return {
      tx: (dx / hw) * strength,
      ty: (dy / hh) * strength,
    };
  }

  if (halo > 0 && outsideDist < halo) {
    const falloff = smoothstep(1 - outsideDist / halo);
    const nx = dx / Math.max(hw, Math.abs(dx));
    const ny = dy / Math.max(hh, Math.abs(dy));
    return {
      tx: nx * strength * falloff,
      ty: ny * strength * falloff,
    };
  }

  return { tx: 0, ty: 0 };
}

function tickMagnetic(now: number) {
  const prev = lastFrameTime || now;
  const rawDt = Math.min(0.033, Math.max(0.001, (now - prev) / 1000));
  lastFrameTime = now;

  // 1. Read phase: batch getBoundingClientRect() before any style writes
  const rects = new Map<MagneticTarget, DOMRect>();
  magneticTargets.forEach((target) => {
    rects.set(target, target.zoneEl.getBoundingClientRect());
  });

  // 2. Compute phase: damped spring integration (2 substeps for stability)
  const substeps = rawDt > 0.018 ? 2 : 1;
  const dt = rawDt / substeps;
  let anyActive = false;

  const pendingWrites: Array<{ target: MagneticTarget; settled: boolean }> = [];

  magneticTargets.forEach((target) => {
    const rect = rects.get(target)!;
    const { tx, ty } = computeTargetOffset(rect, target.strength, target.halo);
    target.tx = tx;
    target.ty = ty;

    const alreadySettledAtZero =
      tx === 0 &&
      ty === 0 &&
      target.curX === 0 &&
      target.curY === 0 &&
      target.vx === 0 &&
      target.vy === 0;

    if (alreadySettledAtZero) {
      return;
    }

    for (let s = 0; s < substeps; s++) {
      const ax = (tx - target.curX) * SPRING_STIFFNESS - target.vx * SPRING_DAMPING;
      const ay = (ty - target.curY) * SPRING_STIFFNESS - target.vy * SPRING_DAMPING;
      target.vx += ax * dt;
      target.vy += ay * dt;
      target.curX += target.vx * dt;
      target.curY += target.vy * dt;
    }

    const nearTarget =
      Math.abs(tx - target.curX) < SETTLE_EPSILON &&
      Math.abs(ty - target.curY) < SETTLE_EPSILON &&
      Math.abs(target.vx) < VELOCITY_EPSILON &&
      Math.abs(target.vy) < VELOCITY_EPSILON;

    if (nearTarget) {
      target.curX = tx;
      target.curY = ty;
      target.vx = 0;
      target.vy = 0;
      pendingWrites.push({ target, settled: tx === 0 && ty === 0 });
    } else {
      anyActive = true;
      pendingWrites.push({ target, settled: false });
    }
  });

  // 3. Write phase: apply GPU transforms after all reads/math complete
  for (const { target, settled } of pendingWrites) {
    if (settled) {
      target.moverEl.style.transform = "";
      target.moverEl.style.willChange = "";
    } else {
      target.moverEl.style.willChange = "transform";
      target.moverEl.style.transform = `translate3d(${target.curX.toFixed(2)}px, ${target.curY.toFixed(2)}px, 0)`;
    }
  }

  if (anyActive) {
    rafId = requestAnimationFrame(tickMagnetic);
  } else {
    rafId = null;
    lastFrameTime = 0;
  }
}

function ensureMagneticLoop() {
  if (rafId === null && magneticTargets.size > 0) {
    lastFrameTime = 0;
    rafId = requestAnimationFrame(tickMagnetic);
  }
}

export function subscribeMouseMove(listener: MouseListener): () => void {
  mouseListeners.add(listener);
  syncGlobalListeners();
  return () => {
    mouseListeners.delete(listener);
    syncGlobalListeners();
  };
}

export function registerMagneticTarget(
  zoneEl: HTMLElement,
  moverEl: HTMLElement,
  strength: number,
  halo: number
): () => void {
  const target: MagneticTarget = {
    zoneEl,
    moverEl,
    strength,
    halo,
    curX: 0,
    curY: 0,
    vx: 0,
    vy: 0,
    tx: 0,
    ty: 0,
  };

  magneticTargets.add(target);
  syncGlobalListeners();

  if (hasPointer) {
    ensureMagneticLoop();
  }

  return () => {
    magneticTargets.delete(target);
    moverEl.style.transform = "";
    moverEl.style.willChange = "";
    syncGlobalListeners();
  };
}
