"use client";

import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "@/hooks/useReducedMotion";

export function CustomCursor() {
  const reducedMotion = useReducedMotion();
  const [enabled, setEnabled] = useState(false);
  const [visible, setVisible] = useState(false);
  const [active, setActive] = useState(false);
  const [label, setLabel] = useState<string | null>(null);

  const dotRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);
  const targetRef = useRef({ x: -100, y: -100 });
  const ringPosRef = useRef({ x: -100, y: -100 });

  useEffect(() => {
    if (reducedMotion) {
      setEnabled(false);
      document.body.classList.remove("has-custom-cursor");
      return;
    }

    const mq = window.matchMedia("(pointer: fine)");
    const update = () => {
      const ok = mq.matches && window.innerWidth >= 1024;
      setEnabled(ok);
      document.body.classList.toggle("has-custom-cursor", ok);
    };

    update();
    mq.addEventListener("change", update);
    window.addEventListener("resize", update);

    return () => {
      mq.removeEventListener("change", update);
      window.removeEventListener("resize", update);
      document.body.classList.remove("has-custom-cursor");
    };
  }, [reducedMotion]);

  useEffect(() => {
    if (!enabled) return;

    let rafId = 0;

    const syncHoverState = (x: number, y: number) => {
      if (x < 0 || y < 0) return;
      const el = document.elementFromPoint(x, y);
      const interactive = el?.closest(
        'a, button, [role="button"], [data-cursor], input, select'
      ) as HTMLElement | null;

      if (interactive) {
        setActive(true);
        const customLabel = interactive.getAttribute("data-cursor-label");
        setLabel(customLabel || null);
      } else {
        setActive(false);
        setLabel(null);
      }
    };

    const onMove = (e: MouseEvent) => {
      targetRef.current.x = e.clientX;
      targetRef.current.y = e.clientY;
      setVisible(true);
      syncHoverState(e.clientX, e.clientY);
    };

    const onScrollOrKey = () => {
      window.requestAnimationFrame(() => {
        syncHoverState(targetRef.current.x, targetRef.current.y);
      });
    };

    const onLeave = () => {
      setVisible(false);
      setActive(false);
      setLabel(null);
    };

    const tick = () => {
      const { x, y } = targetRef.current;
      ringPosRef.current.x += (x - ringPosRef.current.x) * 0.2;
      ringPosRef.current.y += (y - ringPosRef.current.y) * 0.2;

      if (dotRef.current) {
        dotRef.current.style.transform = `translate3d(${x}px, ${y}px, 0) translate(-50%, -50%)`;
      }
      if (ringRef.current) {
        ringRef.current.style.transform = `translate3d(${ringPosRef.current.x}px, ${ringPosRef.current.y}px, 0) translate(-50%, -50%)`;
      }

      rafId = window.requestAnimationFrame(tick);
    };

    window.addEventListener("mousemove", onMove, { passive: true });
    window.addEventListener("scroll", onScrollOrKey, { passive: true });
    window.addEventListener("keydown", onScrollOrKey);
    window.addEventListener("keyup", onScrollOrKey);
    window.addEventListener("click", onScrollOrKey);
    document.addEventListener("mouseleave", onLeave);
    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("scroll", onScrollOrKey);
      window.removeEventListener("keydown", onScrollOrKey);
      window.removeEventListener("keyup", onScrollOrKey);
      window.removeEventListener("click", onScrollOrKey);
      document.removeEventListener("mouseleave", onLeave);
      window.cancelAnimationFrame(rafId);
    };
  }, [enabled]);

  if (!enabled) return null;

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none fixed inset-0 z-[90] transition-opacity duration-200 ${
        visible ? "opacity-100" : "opacity-0"
      }`}
    >
      <div
        ref={dotRef}
        className={`fixed top-0 left-0 h-1.5 w-1.5 rounded-full bg-[var(--matcha-deep)] transition-opacity duration-150 will-change-transform ${
          active ? "opacity-0" : "opacity-90"
        }`}
      />
      <div
        ref={ringRef}
        className={`fixed top-0 left-0 flex items-center justify-center rounded-full border transition-[width,height,background-color,border-color] duration-200 ease-out will-change-transform ${
          active
            ? label
              ? "h-14 w-14 border-[var(--matcha)] bg-[#FAFBF9]/92 shadow-sm"
              : "h-10 w-10 border-[var(--matcha)] bg-[#CFE0C3]/35"
            : "h-7 w-7 border-[#7FA06D]/55 bg-transparent"
        }`}
      >
        {label && (
          <span className="font-mono-tabular text-[9px] font-medium tracking-[0.1em] text-[var(--matcha-deep)]">
            {label}
          </span>
        )}
      </div>
    </div>
  );
}
