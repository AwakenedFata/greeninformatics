"use client";

import React, { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowUpRight, ChevronLeft, ChevronRight } from "lucide-react";
import { CASE_STUDIES, type CaseStudyCard } from "@/data/content";
import type { CaseStudyName } from "@/data/infographics";
import { useReducedMotion } from "@/hooks/useReducedMotion";

gsap.registerPlugin(ScrollTrigger);

interface MissionSectionProps {
  countsByCaseStudy: Record<string, number>;
  onSelectCaseStudy: (caseStudy: CaseStudyName) => void;
}

function TiltCaseStudyCard({
  card,
  count,
  onSelect,
  reducedMotion,
}: {
  card: CaseStudyCard;
  count: number;
  onSelect: () => void;
  reducedMotion: boolean;
}) {
  const cardRef = useRef<HTMLElement>(null);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, active: false });

  const handleMouseMove = (e: React.MouseEvent<HTMLElement>) => {
    if (reducedMotion || !cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    setTilt({
      rx: (0.5 - py) * 6,
      ry: (px - 0.5) * 8,
      active: true,
    });
  };

  const handleMouseLeave = () => {
    setTilt({ rx: 0, ry: 0, active: false });
  };

  return (
    <article
      ref={cardRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{
        transform: reducedMotion
          ? undefined
          : `perspective(1100px) rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg) translateZ(0)`,
        transition: tilt.active
          ? "transform 160ms cubic-bezier(0.22, 1, 0.36, 1), border-color 220ms cubic-bezier(0.22, 1, 0.36, 1)"
          : "transform 400ms cubic-bezier(0.22, 1, 0.36, 1), border-color 220ms cubic-bezier(0.22, 1, 0.36, 1)",
      }}
      className="group sheet-panel relative flex w-[82vw] max-w-[365px] shrink-0 snap-center flex-col justify-between rounded-sm p-6 will-change-transform hover:border-[var(--matcha)] sm:w-[345px] lg:w-[365px]"
    >
      <div className="flex items-start justify-between gap-3">
        <span
          aria-hidden="true"
          className="numeral-outline text-5xl leading-[0.86] font-light tracking-tight select-none sm:text-6xl"
        >
          {card.numeral}
        </span>

        <div className="flex flex-col items-end gap-1 text-right">
          <span className="rounded-sm bg-[var(--matcha-soft)] px-2.5 py-0.5 text-xs font-medium text-[var(--matcha-deep)]">
            {card.scale}
          </span>
          <span className="text-[11px] text-[var(--muted)]">
            {card.focusTag}
          </span>
        </div>
      </div>

      <div className="mt-5 mb-5">
        <div className="hairline-rule mb-4" aria-hidden="true" />
        <h3 className="font-display text-2xl leading-[1.16] font-medium text-[var(--ink)]">
          {card.title}
        </h3>
        <p className="mt-2.5 text-sm leading-relaxed text-[var(--muted)]">
          {card.problem}
        </p>
      </div>

      <div className="flex items-center justify-between border-t border-[var(--rule)] pt-3.5">
        <span className="text-xs text-[var(--muted)]">
          {count > 0 ? `${count} karya terkait` : "Topik studi kasus"}
        </span>

        <button
          type="button"
          onClick={onSelect}
          data-cursor="filter"
          data-cursor-label="LIHAT"
          className="inline-flex items-center gap-1 text-xs font-medium text-[var(--matcha-deep)] transition-colors duration-200 hover:text-[var(--ink)]"
        >
          <span>Lihat karya terkait</span>
          <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      </div>
    </article>
  );
}

export function MissionSection({
  countsByCaseStudy,
  onSelectCaseStudy,
}: MissionSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const viewportRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const progressRef = useRef<HTMLDivElement>(null);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    const section = sectionRef.current;
    const viewport = viewportRef.current;
    const track = trackRef.current;
    if (!section || !viewport || !track || reducedMotion) return;

    const mm = gsap.matchMedia();

    mm.add("(min-width: 1024px)", () => {
      const getScrollAmount = () => {
        const diff = track.scrollWidth - viewport.clientWidth;
        return Math.max(0, diff);
      };

      const tween = gsap.to(track, {
        x: () => -getScrollAmount(),
        ease: "none",
        scrollTrigger: {
          trigger: section,
          start: "top top",
          end: () => `+=${Math.max(760, getScrollAmount() * 0.95)}`,
          pin: true,
          scrub: 0.6,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            if (progressRef.current) {
              progressRef.current.style.transform = `scaleX(${self.progress})`;
            }
          },
        },
      });

      return () => {
        tween.scrollTrigger?.kill();
        tween.kill();
      };
    });

    return () => mm.revert();
  }, [reducedMotion]);

  const nudgeTrack = (dir: -1 | 1) => {
    if (!viewportRef.current) return;
    viewportRef.current.scrollBy({
      left: dir * 340,
      behavior: reducedMotion ? "auto" : "smooth",
    });
  };

  return (
    <section
      id="studi-kasus"
      ref={sectionRef}
      aria-labelledby="mission-heading"
      className="relative flex w-full flex-col justify-center overflow-hidden border-t border-[var(--rule)] bg-[var(--bg)] py-14 lg:min-h-[82svh] lg:py-12"
    >
      {/* Compact 12-col header */}
      <div className="mx-auto mb-7 grid w-full max-w-7xl grid-cols-12 items-end gap-5 px-5 sm:px-8 lg:mb-8">
        <div className="col-span-12 lg:col-span-7">
          <p className="mb-2 text-xs font-medium text-[var(--matcha-deep)]">
            Studi kasus
          </p>
          <h2
            id="mission-heading"
            className="font-display max-w-2xl text-3xl leading-[1.08] font-medium text-[var(--ink)] sm:text-4xl lg:text-[3rem]"
          >
            Enam tantangan nyata komputasi ramah lingkungan.
          </h2>
        </div>

        <div className="col-span-12 flex items-end justify-between gap-4 lg:col-span-4 lg:col-start-9 lg:flex-col lg:items-start">
          <p className="max-w-sm text-sm leading-relaxed text-[var(--muted)] text-balance">
            Mahasiswa membedah persoalan listrik, limbah elektronik, dan pilihan
            teknologi dari skala kampus hingga kota.
          </p>

          <div className="flex shrink-0 items-center gap-2 lg:hidden">
            <button
              type="button"
              onClick={() => nudgeTrack(-1)}
              aria-label="Geser studi kasus ke kiri"
              className="flex h-9 w-9 items-center justify-center rounded-sm border border-[var(--rule)] bg-[var(--surface-raised)] text-[var(--ink)]"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => nudgeTrack(1)}
              aria-label="Geser studi kasus ke kanan"
              className="flex h-9 w-9 items-center justify-center rounded-sm border border-[var(--rule)] bg-[var(--surface-raised)] text-[var(--ink)]"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Horizontal strip */}
      <div
        ref={viewportRef}
        className="relative z-10 w-full overflow-x-auto px-5 pb-2 snap-x snap-mandatory no-scrollbar sm:px-8 lg:overflow-hidden lg:px-0"
      >
        <div
          ref={trackRef}
          className="flex w-max items-stretch gap-5 lg:pl-[max(2rem,calc((100vw-80rem)/2+2rem))] lg:pr-[max(3rem,calc((100vw-80rem)/2+2rem))]"
        >
          {CASE_STUDIES.map((card) => (
            <TiltCaseStudyCard
              key={card.id}
              card={card}
              count={countsByCaseStudy[card.title] ?? 0}
              onSelect={() => onSelectCaseStudy(card.title)}
              reducedMotion={reducedMotion}
            />
          ))}
        </div>
      </div>

      {/* Desktop horizontal progress rail */}
      <div className="mx-auto mt-6 hidden w-full max-w-7xl items-center justify-between gap-6 px-8 lg:flex">
        <span className="text-xs text-[var(--muted)]">
          Gulir ke bawah untuk melihat keenam studi kasus
        </span>
        <div className="h-[2px] w-56 overflow-hidden bg-[var(--rule)]">
          <div
            ref={progressRef}
            className="h-full w-full origin-left bg-[var(--matcha)]"
            style={{ transform: reducedMotion ? "scaleX(1)" : "scaleX(0)" }}
          />
        </div>
      </div>
    </section>
  );
}
