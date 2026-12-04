"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { ArrowDown } from "lucide-react";
import type { ResolvedInfographic } from "@/lib/types";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { useSmoothScroll } from "@/components/providers/SmoothScrollProvider";
import { MagneticButton } from "@/components/ui/MagneticButton";
import { HeroFallback25D } from "@/components/sections/HeroFallback25D";

const HeroScene3D = dynamic(() => import("@/components/sections/HeroScene3D"), {
  ssr: false,
  loading: () => null,
});

const EASE = [0.22, 1, 0.36, 1] as const;

interface HeroSectionProps {
  infographics: ResolvedInfographic[];
}

export function HeroSection({ infographics }: HeroSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const scrollProgressRef = useRef(0);
  const mouseRef = useRef({ x: 0, y: 0 });

  const reducedMotion = useReducedMotion();
  const { scrollTo } = useSmoothScroll();

  const [isDesktop, setIsDesktop] = useState(false);
  const [isHeroVisible, setIsHeroVisible] = useState(true);
  const [webglReady, setWebglReady] = useState(false);

  useEffect(() => {
    const check = () => {
      const desktop = window.innerWidth >= 768;
      setIsDesktop(desktop);

      if (desktop && !reducedMotion) {
        try {
          const canvas = document.createElement("canvas");
          const gl = canvas.getContext("webgl2") || canvas.getContext("webgl");
          setWebglReady(Boolean(gl));
        } catch {
          setWebglReady(false);
        }
      } else {
        setWebglReady(false);
      }
    };

    check();
    window.addEventListener("resize", check);
    return () => window.removeEventListener("resize", check);
  }, [reducedMotion]);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        setIsHeroVisible(entry.isIntersecting);
      },
      { threshold: 0.02 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (reducedMotion) {
      scrollProgressRef.current = 0;
      mouseRef.current = { x: 0, y: 0 };
      return;
    }

    const onScroll = () => {
      const el = sectionRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const h = el.offsetHeight || 1;
      const progress = Math.min(1, Math.max(0, -rect.top / h));
      scrollProgressRef.current = progress;
    };

    const onMouseMove = (e: MouseEvent) => {
      mouseRef.current.x = (e.clientX / window.innerWidth) * 2 - 1;
      mouseRef.current.y = -((e.clientY / window.innerHeight) * 2 - 1);
    };

    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("mousemove", onMouseMove, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("mousemove", onMouseMove);
    };
  }, [reducedMotion]);

  const use3DScene = isDesktop && !reducedMotion && webglReady;

  return (
    <section
      id="top"
      ref={sectionRef}
      aria-label="Halaman utama GreenInformatics"
      className="relative flex min-h-[min(90svh,780px)] w-full flex-col justify-between overflow-hidden bg-[var(--bg)] pt-24 pb-8 sm:pt-28 sm:pb-10"
    >
      {use3DScene ? (
        <HeroScene3D
          items={infographics}
          isActive={isHeroVisible}
          scrollProgressRef={scrollProgressRef}
          mouseRef={mouseRef}
        />
      ) : (
        <HeroFallback25D items={infographics} />
      )}

      {/* Clean light-porcelain readability veil over floating cards */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "linear-gradient(102deg, rgba(250, 251, 249, 0.96) 0%, rgba(250, 251, 249, 0.9) 46%, rgba(250, 251, 249, 0.25) 100%)",
        }}
      />

      <div
        aria-hidden="true"
        className="pointer-events-none absolute right-0 bottom-0 left-0 h-20 bg-gradient-to-t from-[var(--bg)] to-transparent"
      />

      {/* Proportional 12-col left editorial anchor */}
      <div className="relative z-20 mx-auto my-auto grid w-full max-w-7xl grid-cols-12 px-5 py-8 sm:px-8 sm:py-10">
        <motion.div
          initial={reducedMotion ? false : { opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.48, ease: EASE }}
          className="col-span-12 lg:col-span-7"
        >
          <p className="mb-4 text-xs font-medium text-[var(--matcha-deep)]">
            Green Computing &amp; Sustainable AI - IF 24
          </p>

          <h1 className="font-display max-w-2xl text-[2.65rem] leading-[1.03] font-medium tracking-[-0.025em] text-[var(--ink)] sm:text-6xl lg:text-[4.75rem]">
            Teknologi canggih, sumber daya lebih sedikit.
          </h1>

          <p className="mt-5 max-w-xl text-base leading-relaxed text-[var(--muted)] text-balance sm:text-lg">
            Kumpulan infografis solusi terbaik mahasiswa Informatika tentang
            teknologi cerdas yang hemat energi dan ramah lingkungan.
          </p>

          <div className="mt-7 flex flex-col items-stretch gap-3 sm:flex-row sm:items-center">
            <MagneticButton
              variant="primary"
              href="#showcase"
              onClick={() => scrollTo("#showcase", -32)}
              cursorLabel="GALERI"
            >
              Lihat Galeri
            </MagneticButton>

            <MagneticButton
              variant="secondary"
              href="#studi-kasus"
              onClick={() => scrollTo("#studi-kasus", -16)}
              cursorLabel="KASUS"
            >
              Lihat Studi Kasus
            </MagneticButton>
          </div>
        </motion.div>
      </div>

      {/* Compact, human-friendly bottom summary bar (zero dev jargon) */}
      <div className="relative z-20 mx-auto grid w-full max-w-7xl grid-cols-12 items-center gap-4 border-t border-[var(--rule)] px-5 pt-4 sm:px-8">
        <div className="col-span-8 flex flex-wrap items-center gap-x-6 gap-y-1 text-xs text-[var(--muted)]">
          <span>
            <strong className="font-mono-tabular font-medium text-[var(--matcha-deep)]">
              {infographics.length}
            </strong>{" "}
            infografis mahasiswa
          </span>
          <span>
            <strong className="font-mono-tabular font-medium text-[var(--matcha-deep)]">
              6
            </strong>{" "}
            studi kasus nyata
          </span>
        </div>

        <div className="col-span-4 flex justify-end">
          <button
            type="button"
            onClick={() => scrollTo("#manifesto")}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--muted)] transition-colors duration-200 hover:text-[var(--matcha-deep)]"
            aria-label="Gulir ke bagian Manifesto"
          >
            <span>Manifesto</span>
            <ArrowDown
              className="h-3.5 w-3.5 text-[var(--matcha)]"
              aria-hidden="true"
            />
          </button>
        </div>
      </div>
    </section>
  );
}
