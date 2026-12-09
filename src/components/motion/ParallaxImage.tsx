"use client";

import Image from "next/image";
import { useRef } from "react";
import { motion, useReducedMotion, useScroll, useSpring, useTransform } from "motion/react";

type ParallaxImageProps = {
  src: string;
  alt: string;
  className?: string;
  imageClassName?: string;
  priority?: boolean;
  sizes?: string;
};

export function ParallaxImage({
  src,
  alt,
  className = "",
  imageClassName = "",
  priority = false,
  sizes = "100vw",
}: ParallaxImageProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const prefersReducedMotion = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start end", "end start"],
  });
  const offset = useTransform(scrollYProgress, [0, 1], [-16, 16]);
  const parallaxY = useSpring(offset, {
    damping: 30,
    skipInitialAnimation: true,
    stiffness: 100,
  });

  return (
    <div ref={containerRef} className={`relative overflow-hidden ${className}`}>
      <motion.div
        aria-hidden="true"
        className="absolute inset-[-8%]"
        style={{ y: prefersReducedMotion === true ? 0 : parallaxY }}
      >
        <Image
          src={src}
          alt={alt}
          fill
          priority={priority}
          sizes={sizes}
          className={`scale-[1.06] object-cover ${imageClassName}`}
        />
      </motion.div>
    </div>
  );
}
