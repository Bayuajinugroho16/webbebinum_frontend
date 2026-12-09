"use client";

import { Children, type ReactNode } from "react";
import { motion, useReducedMotion } from "motion/react";
import { useMotionReady } from "./useMotionReady";

type StaggerProps = {
  children: ReactNode;
  className?: string;
  once?: boolean;
};

const easing = [0.22, 1, 0.36, 1] as const;

const containerVariants = {
  hidden: {},
  visible: {
    transition: {
      delayChildren: 0.04,
      staggerChildren: 0.12,
    },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 18 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.65, ease: easing },
  },
};

export function Stagger({ children, className, once = true }: StaggerProps) {
  const prefersReducedMotion = useReducedMotion();
  const isReady = useMotionReady();
  const shouldAnimate = isReady && prefersReducedMotion !== true;

  return (
    <motion.div
      className={className}
      initial={false}
      animate={shouldAnimate ? "hidden" : "visible"}
      whileInView={shouldAnimate ? "visible" : undefined}
      viewport={{ once, amount: 0.2 }}
      variants={containerVariants}
    >
      {Children.map(children, (child) => (
        <motion.div className="h-full" variants={itemVariants}>
          {child}
        </motion.div>
      ))}
    </motion.div>
  );
}
