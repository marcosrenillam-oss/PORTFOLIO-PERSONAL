"use client";

import {
  motion,
  useAnimationFrame,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  useVelocity,
} from "motion/react";
import { useRef, type ReactNode } from "react";

/**
 * Endless band that drifts on its own and speeds up (or reverses) with the scroll velocity.
 * Children are rendered twice for a seamless loop. Static under reduced motion.
 */
export function VelocityMarquee({ children, baseSpeed = 2.2, className }: { children: ReactNode; baseSpeed?: number; className?: string }) {
  const reduce = useReducedMotion();
  const baseX = useMotionValue(0);
  const { scrollY } = useScroll();
  const velocity = useSpring(useVelocity(scrollY), { damping: 50, stiffness: 400 });
  const factor = useTransform(velocity, [-1500, 0, 1500], [-4, 0, 4], { clamp: false });
  const direction = useRef(1);
  const x = useTransform(baseX, (v) => `${((((v % 50) + 50) % 50) - 50).toFixed(3)}%`);

  useAnimationFrame((_, delta) => {
    if (reduce) return;
    let move = direction.current * baseSpeed * (delta / 1000);
    const f = factor.get();
    if (f < 0) direction.current = -1;
    else if (f > 0) direction.current = 1;
    move += direction.current * move * Math.abs(f);
    baseX.set(baseX.get() + move);
  });

  return (
    <div className={`flex overflow-hidden ${className ?? ""}`}>
      <motion.div className="flex shrink-0 items-center whitespace-nowrap" style={{ x: reduce ? "0%" : x }}>
        {children}
        {children}
      </motion.div>
    </div>
  );
}
