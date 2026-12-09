"use client";

import type { ReactNode } from "react";
import { motion, useReducedMotion } from "motion/react";
import { useMotionReady } from "./useMotionReady";

type RevealDirection = "up" | "down" | "left" | "right";

type RevealProps = {
  children: ReactNode;
  className?: string;
  delay?: number;
  direction?: RevealDirection;
  once?: boolean;
};

const offsets: Record<RevealDirection, { x: number; y: number }> = {
  up: { x: 0, y: 24 },
  down: { x: 0, y: -24 },
  left: { x: 24, y: 0 },
  right: { x: -24, y: 0 },
};

const easing = [0.22, 1, 0.36, 1] as const;

export function Reveal({
  children,
  className,
  delay = 0,
  direction = "up",
  once = true,
}: RevealProps) {
  const prefersReducedMotion = useReducedMotion();
  const isReady = useMotionReady();
  const offset = offsets[direction];
  const variants = {
    hidden: { opacity: 0, ...offset },
    visible: {
      opacity: 1,
      x: 0,
      y: 0,
      transition: { duration: 0.65, delay, ease: easing },
    },
  };
  const shouldAnimate = isReady && prefersReducedMotion !== true;

  return (
    <motion.div
      className={className}
      initial={false}
      animate={shouldAnimate ? "hidden" : "visible"}
      whileInView={shouldAnimate ? "visible" : undefined}
      viewport={{ once, amount: 0.2 }}
      variants={variants}
    >
      {children}
    </motion.div>
  );
}
