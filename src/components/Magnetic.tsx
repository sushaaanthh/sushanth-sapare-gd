import React, { useEffect, useRef } from "react";
import { useReducedMotion } from "motion/react";
import { registerMagneticTarget } from "../lib/pointerTracker";

interface MagneticProps {
  children: React.ReactNode;
  /** Maximum magnetic offset in px (e.g. 4–8 for nav links, 8–12 for larger buttons). */
  strength?: number;
  /** Extra approach radius in px outside the element bounds. */
  halo?: number;
  /** Layout classes for the outer stationary hitbox container. */
  className?: string;
  /** Layout classes for the inner moving wrapper. */
  innerClassName?: string;
}

/**
 * Wraps an interactive element with a subtle magnetic pull toward the cursor
 * on fine-pointer desktop devices, disabling automatically on touch devices
 * and when prefers-reduced-motion is enabled.
 */
export const Magnetic: React.FC<MagneticProps> = ({
  children,
  strength = 8,
  halo = 10,
  className = "inline-flex",
  innerClassName = "inline-flex",
}) => {
  const prefersReducedMotion = useReducedMotion();
  const zoneRef = useRef<HTMLSpanElement>(null);
  const moverRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const pointerQuery = window.matchMedia("(hover: none), (pointer: coarse)");
    let unregister: (() => void) | null = null;

    const syncRegistration = () => {
      const disabled = Boolean(prefersReducedMotion) || pointerQuery.matches;

      if (disabled) {
        if (unregister) {
          unregister();
          unregister = null;
        }
        return;
      }

      if (!unregister && zoneRef.current && moverRef.current) {
        unregister = registerMagneticTarget(
          zoneRef.current,
          moverRef.current,
          strength,
          halo
        );
      }
    };

    syncRegistration();
    pointerQuery.addEventListener("change", syncRegistration);

    return () => {
      pointerQuery.removeEventListener("change", syncRegistration);
      if (unregister) {
        unregister();
        unregister = null;
      }
    };
  }, [prefersReducedMotion, strength, halo]);

  return (
    <span ref={zoneRef} className={className}>
      <span ref={moverRef} className={innerClassName}>
        {children}
      </span>
    </span>
  );
};

export default Magnetic;
