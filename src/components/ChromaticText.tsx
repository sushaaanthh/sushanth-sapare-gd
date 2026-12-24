import React, { useEffect, useRef } from "react";
import { useReducedMotion } from "motion/react";

interface ChromaticTextProps {
  text: string;
  variant?: "solid" | "outline";
  heroLine?: "1" | "2";
}

interface PointerState {
  active: number;
  nx: number;
  ny: number;
}

const ACTIVE_EASE_SPEED = 8;
const POSITION_EASE_SPEED = 11;
const SETTLE_THRESHOLD = 0.001;

/**
 * Renders 3D metallic champagne-gold display text with subtle pointer-tracked
 * optical chromatic dispersion and dynamic lighting reflections driven via CSS
 * custom properties and requestAnimationFrame without React re-renders.
 */
export const ChromaticText: React.FC<ChromaticTextProps> = ({
  text,
  variant = "solid",
  heroLine,
}) => {
  const prefersReducedMotion = useReducedMotion();
  const containerRef = useRef<HTMLSpanElement>(null);
  const rafRef = useRef<number | null>(null);
  const lastTimeRef = useRef<number>(0);
  const disabledRef = useRef<boolean>(false);

  const currentRef = useRef<PointerState>({ active: 0, nx: 0, ny: 0 });
  const targetRef = useRef<PointerState>({ active: 0, nx: 0, ny: 0 });

  const applyVariables = (state: PointerState) => {
    const el = containerRef.current;
    if (!el) return;

    const { active, nx, ny } = state;
    if (active <= SETTLE_THRESHOLD) {
      el.style.setProperty("--ca-rx", "0px");
      el.style.setProperty("--ca-ry", "0px");
      el.style.setProperty("--ca-gx", "0px");
      el.style.setProperty("--ca-gy", "0px");
      el.style.setProperty("--ca-bx", "0px");
      el.style.setProperty("--ca-by", "0px");
      el.style.setProperty("--ca-alpha", "0");
      el.style.setProperty("--gold-lx", "50%");
      el.style.setProperty("--gold-ly", "50%");
      return;
    }

    const dist = Math.min(1, Math.hypot(nx, ny));
    const theta = nx * 1.15 + ny * 0.75;
    // Restrained ~1.1px–2.4px optical dispersion around the 3D gold lettering
    const mag = (1.1 + dist * 1.3) * active;

    const vx = Math.cos(theta) * mag;
    const vy = Math.sin(theta) * mag;

    const rx = vx;
    const ry = vy;
    const bx = -vx;
    const by = -vy;
    const gx = -vy * 0.55;
    const gy = vx * 0.55;

    // Subtle specular lighting shift across the metallic gold surface
    const lx = 50 + nx * 16 * active;
    const ly = 50 + ny * 14 * active;

    el.style.setProperty("--ca-rx", `${rx.toFixed(3)}px`);
    el.style.setProperty("--ca-ry", `${ry.toFixed(3)}px`);
    el.style.setProperty("--ca-gx", `${gx.toFixed(3)}px`);
    el.style.setProperty("--ca-gy", `${gy.toFixed(3)}px`);
    el.style.setProperty("--ca-bx", `${bx.toFixed(3)}px`);
    el.style.setProperty("--ca-by", `${by.toFixed(3)}px`);
    el.style.setProperty("--ca-alpha", active.toFixed(4));
    el.style.setProperty("--gold-lx", `${lx.toFixed(2)}%`);
    el.style.setProperty("--gold-ly", `${ly.toFixed(2)}%`);
  };

  const stopLoop = () => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    lastTimeRef.current = 0;
  };

  const tick = (now: number) => {
    const prevTime = lastTimeRef.current || now;
    const dt = Math.min(0.05, Math.max(0.001, (now - prevTime) / 1000));
    lastTimeRef.current = now;

    const cur = currentRef.current;
    const tgt = targetRef.current;

    const activeAlpha = 1 - Math.exp(-ACTIVE_EASE_SPEED * dt);
    const posAlpha = 1 - Math.exp(-POSITION_EASE_SPEED * dt);

    cur.active += (tgt.active - cur.active) * activeAlpha;
    cur.nx += (tgt.nx - cur.nx) * posAlpha;
    cur.ny += (tgt.ny - cur.ny) * posAlpha;

    const settled =
      Math.abs(tgt.active - cur.active) < SETTLE_THRESHOLD &&
      Math.abs(tgt.nx - cur.nx) < SETTLE_THRESHOLD &&
      Math.abs(tgt.ny - cur.ny) < SETTLE_THRESHOLD;

    if (settled) {
      cur.active = tgt.active;
      cur.nx = tgt.nx;
      cur.ny = tgt.ny;
      applyVariables(cur);
      rafRef.current = null;
      lastTimeRef.current = 0;
      return;
    }

    applyVariables(cur);
    rafRef.current = requestAnimationFrame(tick);
  };

  const ensureLoop = () => {
    if (disabledRef.current) return;
    if (rafRef.current === null) {
      lastTimeRef.current = 0;
      rafRef.current = requestAnimationFrame(tick);
    }
  };

  useEffect(() => {
    const pointerQuery = window.matchMedia("(hover: none), (pointer: coarse)");

    const syncDisabledState = () => {
      const disabled = Boolean(prefersReducedMotion) || pointerQuery.matches;
      disabledRef.current = disabled;

      if (disabled) {
        stopLoop();
        targetRef.current = { active: 0, nx: 0, ny: 0 };
        currentRef.current = { active: 0, nx: 0, ny: 0 };
        applyVariables(currentRef.current);
      }
    };

    syncDisabledState();
    pointerQuery.addEventListener("change", syncDisabledState);

    return () => {
      pointerQuery.removeEventListener("change", syncDisabledState);
      stopLoop();
    };
  }, [prefersReducedMotion]);

  const updatePointerTarget = (
    e: React.PointerEvent<HTMLSpanElement>,
    isEnter = false
  ) => {
    if (disabledRef.current || e.pointerType === "touch") return;
    const el = containerRef.current;
    if (!el) return;

    const rect = el.getBoundingClientRect();
    if (!rect.width || !rect.height) return;

    const nx = Math.max(
      -1,
      Math.min(1, ((e.clientX - rect.left) / rect.width) * 2 - 1)
    );
    const ny = Math.max(
      -1,
      Math.min(1, ((e.clientY - rect.top) / rect.height) * 2 - 1)
    );

    if (isEnter && currentRef.current.active < 0.02) {
      currentRef.current.nx = nx;
      currentRef.current.ny = ny;
    }

    targetRef.current.active = 1;
    targetRef.current.nx = nx;
    targetRef.current.ny = ny;
    ensureLoop();
  };

  const resetPointerTarget = (e: React.PointerEvent<HTMLSpanElement>) => {
    if (e.pointerType === "touch") return;
    targetRef.current.active = 0;
    ensureLoop();
  };

  return (
    <span
      ref={containerRef}
      data-kintsugi-occlude
      data-kintsugi-radius="4"
      data-hero-line={heroLine}
      className="chromatic-text"
      data-variant={variant}
      onPointerEnter={(e) => updatePointerTarget(e, true)}
      onPointerMove={(e) => updatePointerTarget(e, false)}
      onPointerLeave={resetPointerTarget}
      onPointerCancel={resetPointerTarget}
    >
      <span className="chromatic-channels" aria-hidden="true" data-text={text}>
        <span className="chromatic-channel-g">{text}</span>
      </span>
      <span className="gold-3d-extrude" aria-hidden="true">
        {text}
      </span>
      {variant === "outline" && (
        <span className="gold-3d-rim" aria-hidden="true">
          {text}
        </span>
      )}
      <span className="chromatic-text__base">{text}</span>
    </span>
  );
};

export default ChromaticText;
