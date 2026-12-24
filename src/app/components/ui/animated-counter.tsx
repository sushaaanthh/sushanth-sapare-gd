import React, { useRef, useState, useEffect } from "react";
import { useInView } from "motion/react";
import { Gold3DText, type Gold3DTier } from "../../../components/Gold3DText";

export function AnimatedCounter({
  value,
  suffix = "",
  gold3dTier,
}: {
  value: number;
  suffix?: string;
  gold3dTier?: Gold3DTier;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const isInView = useInView(ref, { once: true });
  const [count, setCount] = useState(0);

  useEffect(() => {
    if (!isInView) return;
    let raf: number;
    const start = performance.now();
    const duration = 1800;

    function tick(now: number) {
      const progress = Math.min((now - start) / duration, 1);
      const ease = 1 - Math.pow(1 - progress, 4);
      setCount(Math.floor(ease * value));
      if (progress < 1) raf = requestAnimationFrame(tick);
      else setCount(value);
    }

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [isInView, value]);

  const content = `${count}${suffix}`;

  return (
    <span ref={ref} className="tabular-nums">
      {gold3dTier ? <Gold3DText tier={gold3dTier}>{content}</Gold3DText> : content}
    </span>
  );
}
