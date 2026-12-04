"use client";

import Image from "next/image";
import { motion, useScroll, useTransform } from "framer-motion";
import { useRef } from "react";
import type { ResolvedInfographic } from "@/lib/types";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { InfographicPlaceholder } from "@/components/ui/InfographicPlaceholder";

interface HeroFallback25DProps {
  items: ResolvedInfographic[];
}

const LAYER_CARDS = [
  {
    className:
      "top-[8%] -right-8 w-40 sm:right-6 sm:w-52 rotate-[4deg] opacity-35 z-10",
    depth: 1,
  },
  {
    className:
      "bottom-[12%] -right-6 w-44 sm:right-8 sm:w-52 rotate-[-4deg] opacity-35 z-10",
    depth: 2,
  },
  {
    className:
      "bottom-[16%] -left-8 w-36 sm:left-6 sm:w-44 rotate-[5deg] opacity-25 z-0",
    depth: 3,
  },
];

export function HeroFallback25D({ items }: HeroFallback25DProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const reducedMotion = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end start"],
  });

  const yLayer1 = useTransform(scrollYProgress, [0, 1], [0, -28]);
  const yLayer2 = useTransform(scrollYProgress, [0, 1], [0, -56]);
  const yLayer3 = useTransform(scrollYProgress, [0, 1], [0, -84]);

  const displayed = items.slice(0, LAYER_CARDS.length);

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden"
    >
      {displayed.map((item, idx) => {
        const cfg = LAYER_CARDS[idx];
        const y = reducedMotion
          ? 0
          : cfg.depth === 1
            ? yLayer1
            : cfg.depth === 2
              ? yLayer2
              : yLayer3;

        return (
          <motion.div
            key={item.id}
            style={{ y }}
            className={`absolute overflow-hidden rounded-sm border border-[var(--rule)] bg-[var(--surface-raised)] shadow-xs ${cfg.className}`}
          >
            <div className="relative aspect-[16/10] w-full">
              {item.exists ? (
                <Image
                  src={item.src}
                  alt=""
                  fill
                  sizes="(max-width: 640px) 180px, 240px"
                  placeholder="blur"
                  blurDataURL={item.blurDataURL}
                  className="object-cover"
                  priority={idx < 2}
                />
              ) : (
                <InfographicPlaceholder
                  title={item.title}
                  caseStudy={item.caseStudy}
                  compact
                />
              )}
              <div className="absolute inset-0 bg-[#FAFBF9]/30" />
            </div>
          </motion.div>
        );
      })}
    </div>
  );
}
