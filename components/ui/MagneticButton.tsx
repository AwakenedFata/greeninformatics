"use client";

import React, { useRef } from "react";
import { motion, useMotionValue, useSpring } from "framer-motion";
import { useReducedMotion } from "@/hooks/useReducedMotion";

interface MagneticButtonProps {
  children: React.ReactNode;
  onClick?: () => void;
  href?: string;
  variant?: "primary" | "secondary" | "ghost";
  className?: string;
  ariaLabel?: string;
  cursorLabel?: string;
  strength?: number;
  type?: "button" | "submit" | "reset";
}

export function MagneticButton({
  children,
  onClick,
  href,
  variant = "primary",
  className = "",
  ariaLabel,
  cursorLabel,
  strength = 0.16,
  type = "button",
}: MagneticButtonProps) {
  const ref = useRef<HTMLElement>(null);
  const reducedMotion = useReducedMotion();

  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const springX = useSpring(x, { stiffness: 280, damping: 24, mass: 0.35 });
  const springY = useSpring(y, { stiffness: 280, damping: 24, mass: 0.35 });

  const handleMouseMove = (e: React.MouseEvent) => {
    if (reducedMotion || !ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const dx = e.clientX - (rect.left + rect.width / 2);
    const dy = e.clientY - (rect.top + rect.height / 2);
    x.set(dx * strength);
    y.set(dy * strength);
  };

  const handleMouseLeave = () => {
    x.set(0);
    y.set(0);
  };

  const variantClasses = {
    primary:
      "bg-[var(--matcha-deep)] text-[#FAFBF9] font-medium border border-[var(--matcha-deep)] hover:bg-[#334C2C]",
    secondary:
      "bg-[var(--surface-raised)] text-[var(--ink)] font-medium border border-[var(--rule-strong)] hover:border-[var(--matcha-deep)] hover:bg-[var(--matcha-soft)]/50",
    ghost:
      "bg-transparent text-[var(--ink)] font-medium border border-[var(--rule)] hover:border-[var(--matcha)] hover:bg-[var(--surface)]",
  }[variant];

  const sharedClasses = `group relative inline-flex items-center justify-center gap-2 rounded-sm px-5 py-2.5 text-sm transition-colors duration-200 ${variantClasses} ${className}`;

  if (href) {
    return (
      <motion.a
        ref={ref as React.RefObject<HTMLAnchorElement>}
        href={href}
        onClick={(e) => {
          if (onClick) {
            e.preventDefault();
            onClick();
          }
        }}
        style={reducedMotion ? undefined : { x: springX, y: springY }}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        aria-label={ariaLabel}
        data-cursor="magnetic"
        data-cursor-label={cursorLabel}
        className={sharedClasses}
      >
        {children}
      </motion.a>
    );
  }

  return (
    <motion.button
      ref={ref as React.RefObject<HTMLButtonElement>}
      type={type}
      onClick={onClick}
      style={reducedMotion ? undefined : { x: springX, y: springY }}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      aria-label={ariaLabel}
      data-cursor="magnetic"
      data-cursor-label={cursorLabel}
      className={sharedClasses}
    >
      {children}
    </motion.button>
  );
}
