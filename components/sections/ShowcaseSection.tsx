"use client";

import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import Image from "next/image";
import Link from "next/link";
import { LayoutGroup, motion } from "framer-motion";
import {
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  Expand,
  Pause,
  Play,
  RotateCcw,
  Users,
} from "lucide-react";
import type { ResolvedInfographic } from "@/lib/types";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { InfographicPlaceholder } from "@/components/ui/InfographicPlaceholder";
import { InfographicLightbox } from "@/components/sections/InfographicLightbox";

export interface ShowcaseFilterState {
  type: "all" | "caseStudy" | "role";
  value: string;
}

interface ShowcaseSectionProps {
  infographics: ResolvedInfographic[];
  filter: ShowcaseFilterState;
  onFilterChange: (next: ShowcaseFilterState) => void;
}

const AUTOPLAY_MS = 5500;
const EASE = [0.22, 1, 0.36, 1] as const;

function displayGroupName(group: string): string {
  return !group || group.trim().toUpperCase() === "TODO"
    ? "Mahasiswa Informatika"
    : group;
}

export function ShowcaseSection({
  infographics,
  filter,
  onFilterChange,
}: ShowcaseSectionProps) {
  const reducedMotion = useReducedMotion();

  const [filterMode, setFilterMode] = useState<"caseStudy" | "role">(
    filter.type === "role" ? "role" : "caseStudy"
  );
  const [activeIndex, setActiveIndex] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [isManuallyPaused, setIsManuallyPaused] = useState(false);
  const [isInView, setIsInView] = useState(false);
  const [autoplayTick, setAutoplayTick] = useState(0);
  const [viewportWidth, setViewportWidth] = useState(1280);

  const sectionRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const railRef = useRef<HTMLDivElement>(null);
  const thumbRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const wheelLockRef = useRef(0);
  const dragInfoRef = useRef<{ startX: number; moved: boolean } | null>(null);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => setIsInView(entry.isIntersecting),
      { threshold: 0.05 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (filter.type === "caseStudy") setFilterMode("caseStudy");
    if (filter.type === "role") setFilterMode("role");
  }, [filter.type]);

  useEffect(() => {
    const update = () => setViewportWidth(window.innerWidth);
    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, []);

  const caseStudyOptions = useMemo(() => {
    const map = new Map<string, number>();
    for (const item of infographics) {
      map.set(item.caseStudy, (map.get(item.caseStudy) ?? 0) + 1);
    }
    return Array.from(map.entries());
  }, [infographics]);

  const roleOptions = useMemo(() => {
    const map = new Map<string, number>();
    for (const item of infographics) {
      map.set(item.role, (map.get(item.role) ?? 0) + 1);
    }
    return Array.from(map.entries());
  }, [infographics]);

  const filteredItems = useMemo(() => {
    if (filter.type === "all" || !filter.value) return infographics;
    if (filter.type === "caseStudy") {
      return infographics.filter((i) => i.caseStudy === filter.value);
    }
    return infographics.filter((i) => i.role === filter.value);
  }, [infographics, filter]);

  useEffect(() => {
    setActiveIndex(0);
    setAutoplayTick((t) => t + 1);
  }, [filter.type, filter.value]);

  const safeIndex = Math.min(activeIndex, Math.max(0, filteredItems.length - 1));
  const activeItem = filteredItems[safeIndex];

  const goPrev = useCallback(() => {
    if (filteredItems.length <= 1) return;
    setActiveIndex(
      (prev) => (prev - 1 + filteredItems.length) % filteredItems.length
    );
    setAutoplayTick((t) => t + 1);
  }, [filteredItems.length]);

  const goNext = useCallback(() => {
    if (filteredItems.length <= 1) return;
    setActiveIndex((prev) => (prev + 1) % filteredItems.length);
    setAutoplayTick((t) => t + 1);
  }, [filteredItems.length]);

  const isAutoplayActive =
    isInView &&
    !reducedMotion &&
    !isHovered &&
    !isManuallyPaused &&
    !lightboxOpen &&
    filteredItems.length > 1;

  useEffect(() => {
    if (!isAutoplayActive) return;
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % filteredItems.length);
      setAutoplayTick((t) => t + 1);
    }, AUTOPLAY_MS);
    return () => window.clearInterval(timer);
  }, [isAutoplayActive, filteredItems.length]);

  useEffect(() => {
    if (!isInView) return;
    const btn = thumbRefs.current[safeIndex];
    const container = railRef.current;
    if (!btn || !container) return;
    const targetLeft =
      btn.offsetLeft - container.clientWidth / 2 + btn.clientWidth / 2;
    container.scrollTo({
      left: Math.max(0, targetLeft),
      behavior: reducedMotion ? "auto" : "smooth",
    });
  }, [safeIndex, reducedMotion, isInView]);

  const getRelativeOffset = (index: number) => {
    const len = filteredItems.length;
    let diff = index - safeIndex;
    if (len >= 4) {
      if (diff > len / 2) diff -= len;
      if (diff < -len / 2) diff += len;
    }
    return diff;
  };

  const handlePointerDown = (e: React.PointerEvent) => {
    dragInfoRef.current = { startX: e.clientX, moved: false };
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!dragInfoRef.current) return;
    if (Math.abs(e.clientX - dragInfoRef.current.startX) > 10) {
      dragInfoRef.current.moved = true;
    }
  };

  const handlePointerUp = (e: React.PointerEvent) => {
    if (!dragInfoRef.current) return;
    const dx = e.clientX - dragInfoRef.current.startX;
    dragInfoRef.current = null;
    if (Math.abs(dx) > 45) {
      if (dx > 0) goPrev();
      else goNext();
    }
  };

  const handleStageWheel = (e: React.WheelEvent) => {
    const isHorizontal =
      Math.abs(e.deltaX) > Math.abs(e.deltaY) && Math.abs(e.deltaX) > 12;
    const isShiftWheel = e.shiftKey && Math.abs(e.deltaY) > 12;
    if (!isHorizontal && !isShiftWheel) return;

    e.preventDefault();
    const now = Date.now();
    if (now - wheelLockRef.current < 320) return;
    wheelLockRef.current = now;

    const delta = isHorizontal ? e.deltaX : e.deltaY;
    if (delta > 0) goNext();
    else goPrev();
  };

  const handleStageKeyDown = (e: React.KeyboardEvent) => {
    if (lightboxOpen) return;
    if (e.key === "ArrowLeft") {
      e.preventDefault();
      goPrev();
    } else if (e.key === "ArrowRight") {
      e.preventDefault();
      goNext();
    } else if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      setLightboxOpen(true);
    }
  };

  const isMobile = viewportWidth < 640;
  const isTablet = viewportWidth >= 640 && viewportWidth < 1024;
  const baseStepX = isMobile ? 160 : isTablet ? 250 : 335;
  const cardBaseHeight = isMobile ? 250 : isTablet ? 340 : 400;

  return (
    <LayoutGroup>
      <section
        id="showcase"
        ref={sectionRef}
        aria-labelledby="showcase-heading"
        className="relative w-full overflow-hidden border-t border-[var(--rule)] bg-[var(--surface)] py-14 sm:py-18"
      >
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          {/* Proportional 12-col Header + Counter */}
          <div className="grid grid-cols-12 items-end gap-4">
            <div className="col-span-12 lg:col-span-7">
              <p className="mb-2 text-xs font-medium text-[var(--matcha-deep)]">
                Galeri karya
              </p>
              <h2
                id="showcase-heading"
                className="font-display text-3xl leading-[1.08] font-medium text-[var(--ink)] sm:text-4xl lg:text-[3rem]"
              >
                Infografis solusi mahasiswa Informatika.
              </h2>
            </div>

            <div className="col-span-12 flex flex-wrap items-center gap-2.5 lg:col-span-5 lg:justify-end">
              <div className="flex items-baseline gap-1.5 rounded-sm border border-[var(--rule)] bg-[var(--surface-raised)] px-3.5 py-1.5">
                <span className="font-mono-tabular text-lg font-medium text-[var(--matcha-deep)]">
                  {filteredItems.length > 0
                    ? String(safeIndex + 1).padStart(2, "0")
                    : "00"}
                </span>
                <span className="font-mono-tabular text-xs text-[var(--muted)]">
                  / {String(filteredItems.length).padStart(2, "0")}
                </span>
              </div>

              {filteredItems.length > 1 && !reducedMotion && (
                <button
                  type="button"
                  onClick={() => setIsManuallyPaused((p) => !p)}
                  aria-label={
                    isManuallyPaused
                      ? "Lanjutkan putar otomatis"
                      : "Jeda putar otomatis"
                  }
                  className="flex h-9 items-center gap-1.5 rounded-sm border border-[var(--rule)] bg-[var(--surface-raised)] px-3.5 text-xs font-medium text-[var(--ink)] transition-colors duration-200 hover:border-[var(--matcha)]"
                >
                  {isManuallyPaused ? (
                    <>
                      <Play className="h-3.5 w-3.5 text-[var(--matcha-deep)]" />
                      <span>Putar</span>
                    </>
                  ) : (
                    <>
                      <Pause className="h-3.5 w-3.5 text-[var(--matcha-deep)]" />
                      <span>Jeda</span>
                    </>
                  )}
                </button>
              )}
            </div>
          </div>

          {/* Compact Filter Strip — single-row horizontal scroll on mobile */}
          <div className="mt-6 flex flex-col gap-3 border-y border-[var(--rule)] py-3.5">
            <div className="flex flex-wrap items-center justify-between gap-2.5">
              <div
                role="tablist"
                aria-label="Kategori penyaringan karya"
                className="inline-flex rounded-sm border border-[var(--rule)] bg-[var(--surface-raised)] p-0.5"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={filterMode === "caseStudy"}
                  onClick={() => setFilterMode("caseStudy")}
                  className={`rounded-sm px-3 py-1 text-xs font-medium transition-colors duration-200 ${
                    filterMode === "caseStudy"
                      ? "bg-[var(--matcha-soft)] text-[var(--matcha-deep)]"
                      : "text-[var(--muted)] hover:text-[var(--ink)]"
                  }`}
                >
                  Studi kasus
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={filterMode === "role"}
                  onClick={() => setFilterMode("role")}
                  className={`rounded-sm px-3 py-1 text-xs font-medium transition-colors duration-200 ${
                    filterMode === "role"
                      ? "bg-[var(--matcha-soft)] text-[var(--matcha-deep)]"
                      : "text-[var(--muted)] hover:text-[var(--ink)]"
                  }`}
                >
                  Peran
                </button>
              </div>

              {filter.type !== "all" && (
                <button
                  type="button"
                  onClick={() => onFilterChange({ type: "all", value: "" })}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--matcha-deep)] transition-colors hover:text-[var(--ink)]"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  Tampilkan semua
                </button>
              )}
            </div>

            {/* Single horizontal scrollable row on mobile; wraps cleanly on sm+ */}
            <div
              data-gallery-filter-rail
              className="-mx-5 flex flex-nowrap items-center gap-2 overflow-x-auto px-5 pb-1 no-scrollbar sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0 sm:pb-0"
            >
              <button
                type="button"
                onClick={() => onFilterChange({ type: "all", value: "" })}
                className={`shrink-0 whitespace-nowrap rounded-sm border px-3 py-1.5 text-xs transition-colors duration-200 ${
                  filter.type === "all"
                    ? "border-[var(--matcha-deep)] bg-[var(--matcha-deep)] font-medium text-[#FAFBF9]"
                    : "border-[var(--rule)] bg-[var(--surface-raised)] text-[var(--ink)] hover:border-[var(--matcha)]"
                }`}
              >
                Semua ({infographics.length})
              </button>

              {(filterMode === "caseStudy"
                ? caseStudyOptions
                : roleOptions
              ).map(([label, count]) => {
                const isActive =
                  filter.type === filterMode && filter.value === label;
                return (
                  <button
                    key={`${filterMode}-${label}`}
                    type="button"
                    onClick={() =>
                      onFilterChange({
                        type: filterMode,
                        value: label,
                      })
                    }
                    className={`shrink-0 whitespace-nowrap rounded-sm border px-3 py-1.5 text-xs transition-colors duration-200 ${
                      isActive
                        ? "border-[var(--matcha-deep)] bg-[var(--matcha-deep)] font-medium text-[#FAFBF9]"
                        : "border-[var(--rule)] bg-[var(--surface-raised)] text-[var(--ink)] hover:border-[var(--matcha)]"
                    }`}
                  >
                    {label}{" "}
                    <span
                      className={`font-mono-tabular ml-1 text-[11px] ${
                        isActive ? "text-[#FAFBF9]/80" : "text-[var(--muted)]"
                      }`}
                    >
                      {count}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* 3D Coverflow Stage */}
        {filteredItems.length === 0 ? (
          <div className="mx-auto mt-10 max-w-xl px-5 text-center">
            <div className="sheet-panel rounded-sm p-8">
              <p className="font-display text-2xl text-[var(--ink)]">
                Belum ada infografis untuk kategori ini.
              </p>
              <button
                type="button"
                onClick={() => onFilterChange({ type: "all", value: "" })}
                className="mt-4 rounded-sm border border-[var(--matcha-deep)] bg-[var(--matcha-deep)] px-5 py-2 text-xs font-medium text-[#FAFBF9]"
              >
                Lihat semua karya
              </button>
            </div>
          </div>
        ) : (
          <div
            ref={stageRef}
            tabIndex={0}
            role="region"
            aria-roledescription="carousel"
            aria-label="Galeri infografis mahasiswa"
            onKeyDown={handleStageKeyDown}
            onWheel={handleStageWheel}
            onMouseEnter={() => setIsHovered(true)}
            onMouseLeave={() => setIsHovered(false)}
            onFocus={() => setIsHovered(true)}
            onBlur={() => setIsHovered(false)}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            className="relative mx-auto mt-6 flex w-full max-w-[1440px] flex-col items-center outline-none focus-visible:ring-1 focus-visible:ring-[var(--matcha-deep)]"
          >
            {/* Tightly proportioned 3D Stage */}
            <div
              className="relative flex w-full items-center justify-center overflow-visible select-none"
              style={{
                height: `${cardBaseHeight + 28}px`,
                perspective: "1450px",
              }}
            >
              {filteredItems.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={goPrev}
                    aria-label="Infografis sebelumnya"
                    data-cursor="nav"
                    className="absolute top-1/2 left-3 z-40 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-sm border border-[var(--rule-strong)] bg-[var(--surface-raised)]/95 text-[var(--ink)] shadow-sm transition-colors duration-200 hover:border-[var(--matcha-deep)] sm:left-6 lg:h-11 lg:w-11"
                  >
                    <ChevronLeft className="h-5 w-5" />
                  </button>
                  <button
                    type="button"
                    onClick={goNext}
                    aria-label="Infografis berikutnya"
                    data-cursor="nav"
                    className="absolute top-1/2 right-3 z-40 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-sm border border-[var(--rule-strong)] bg-[var(--surface-raised)]/95 text-[var(--ink)] shadow-sm transition-colors duration-200 hover:border-[var(--matcha-deep)] sm:right-6 lg:h-11 lg:w-11"
                  >
                    <ChevronRight className="h-5 w-5" />
                  </button>
                </>
              )}

              {filteredItems.map((item, idx) => {
                const offset = getRelativeOffset(idx);
                const abs = Math.abs(offset);
                if (abs > 2) return null;

                const isCenter = offset === 0;
                const sign = offset < 0 ? -1 : 1;

                const clampedAspect = Math.min(
                  1.82,
                  Math.max(0.75, item.aspectRatio || 1.5)
                );
                const maxW = isMobile
                  ? viewportWidth - 64
                  : isTablet
                    ? 500
                    : 640;
                const cardW = Math.min(
                  maxW,
                  Math.round(cardBaseHeight * clampedAspect)
                );
                const cardH = Math.min(
                  cardBaseHeight,
                  Math.round(cardW / clampedAspect)
                );

                const translateX =
                  offset === 0
                    ? 0
                    : sign * (baseStepX * (abs === 1 ? 0.92 : 1.52));
                const rotateY =
                  offset === 0 ? 0 : -sign * (abs === 1 ? 34 : 48);
                const scale = isCenter ? 1 : abs === 1 ? 0.78 : 0.6;
                const opacity = isCenter ? 1 : abs === 1 ? 0.62 : 0.28;
                const blurPx = isCenter ? 0 : abs === 1 ? 2.2 : 4.5;
                const zIndex = 30 - abs * 8;

                return (
                  <motion.div
                    key={item.id}
                    layoutId={
                      isCenter && !lightboxOpen && !reducedMotion
                        ? `infographic-frame-${item.id}`
                        : undefined
                    }
                    initial={false}
                    animate={{
                      x: translateX,
                      scale,
                      rotateY,
                      opacity,
                      zIndex,
                    }}
                    transition={
                      reducedMotion
                        ? { duration: 0.01 }
                        : {
                            duration: 0.4,
                            ease: EASE,
                          }
                    }
                    onClick={() => {
                      if (dragInfoRef.current?.moved) return;
                      if (isCenter) {
                        setLightboxOpen(true);
                      } else {
                        setActiveIndex(idx);
                        setAutoplayTick((t) => t + 1);
                      }
                    }}
                    role="button"
                    tabIndex={isCenter ? 0 : -1}
                    aria-label={
                      isCenter
                        ? `Perbesar infografis: ${item.title}`
                        : `Pilih infografis: ${item.title}`
                    }
                    data-cursor="card"
                    data-cursor-label={isCenter ? "LIHAT" : "PILIH"}
                    style={{
                      width: `${cardW}px`,
                      height: `${cardH}px`,
                      filter: blurPx > 0 ? `blur(${blurPx}px)` : "none",
                      transformStyle: "preserve-3d",
                    }}
                    className={`group absolute overflow-hidden rounded-sm border bg-[var(--surface-raised)] transition-[border-color] duration-200 ${
                      isCenter
                        ? "cursor-pointer border-[var(--matcha)] shadow-[0_18px_40px_-18px_rgba(31,38,31,0.22)]"
                        : "cursor-pointer border-[var(--rule)]"
                    }`}
                  >
                    {item.exists ? (
                      <Image
                        src={item.src}
                        alt={item.title}
                        fill
                        sizes="(max-width: 640px) 88vw, (max-width: 1024px) 500px, 640px"
                        placeholder="blur"
                        blurDataURL={item.blurDataURL}
                        loading={isCenter ? "eager" : "lazy"}
                        className="bg-[var(--surface-raised)] object-contain"
                        draggable={false}
                      />
                    ) : (
                      <InfographicPlaceholder
                        title={item.title}
                        caseStudy={item.caseStudy}
                      />
                    )}

                    {isCenter && (
                      <div className="pointer-events-none absolute top-3 right-3 flex items-center gap-1.5 rounded-sm border border-[var(--rule-strong)] bg-[var(--surface-raised)]/95 px-2.5 py-1 text-xs font-medium text-[var(--ink)] opacity-0 shadow-xs transition-opacity duration-200 group-hover:opacity-100">
                        <Expand className="h-3.5 w-3.5 text-[var(--matcha-deep)]" />
                        <span>Perbesar</span>
                      </div>
                    )}
                  </motion.div>
                );
              })}
            </div>

            {/* Compact Progress Bar & Active Slide Info */}
            {activeItem && (
              <div className="mx-auto mt-3 w-full max-w-5xl px-5 sm:px-8">
                <div className="mb-4 flex items-center gap-3">
                  <div className="relative h-[2px] flex-1 overflow-hidden bg-[var(--rule)]">
                    <div
                      className="absolute inset-y-0 left-0 bg-[var(--silver)] transition-all duration-300"
                      style={{
                        width: `${((safeIndex + 1) / filteredItems.length) * 100}%`,
                      }}
                    />
                    {isAutoplayActive && (
                      <motion.div
                        key={`autoplay-bar-${autoplayTick}-${safeIndex}`}
                        initial={{ scaleX: 0 }}
                        animate={{ scaleX: 1 }}
                        transition={{
                          duration: AUTOPLAY_MS / 1000,
                          ease: "linear",
                        }}
                        className="h-full w-full origin-left bg-[var(--matcha)]"
                      />
                    )}
                  </div>
                </div>

                <div className="sheet-panel grid grid-cols-12 items-start gap-4 rounded-sm p-4 sm:items-center sm:p-5">
                  <div className="col-span-12 sm:col-span-9">
                    <div className="mb-2 flex flex-wrap items-center gap-2 text-xs">
                      <span className="rounded-sm bg-[var(--matcha-soft)] px-2.5 py-0.5 font-medium text-[var(--matcha-deep)]">
                        {activeItem.role}
                      </span>
                      <span className="rounded-sm border border-[var(--rule)] bg-[var(--surface)] px-2.5 py-0.5 text-[var(--ink)]">
                        {activeItem.caseStudy}
                      </span>
                      <span className="inline-flex items-center gap-1.5 text-[var(--muted)]">
                        <Users className="h-3.5 w-3.5" aria-hidden="true" />
                        {displayGroupName(activeItem.group)}
                      </span>
                    </div>

                    <h3 className="font-display text-xl leading-tight font-medium text-[var(--ink)] sm:text-2xl">
                      {activeItem.title}
                    </h3>
                    <p className="mt-1.5 line-clamp-2 max-w-2xl text-sm leading-relaxed text-[var(--muted)]">
                      {activeItem.summary}
                    </p>
                  </div>

                  <div className="col-span-12 flex flex-wrap items-center gap-2.5 sm:col-span-3 sm:flex-col sm:items-end">
                    <button
                      type="button"
                      onClick={() => setLightboxOpen(true)}
                      data-cursor="open"
                      data-cursor-label="LIHAT"
                      className="inline-flex flex-1 items-center justify-center gap-2 rounded-sm border border-[var(--matcha-deep)] bg-[var(--matcha-deep)] px-4 py-2.5 text-xs font-medium text-[#FAFBF9] transition-colors duration-200 hover:bg-[#334C2C] sm:w-full sm:flex-none"
                    >
                      <Expand className="h-3.5 w-3.5" />
                      <span>Perbesar gambar</span>
                    </button>

                    <Link
                      href={`/karya/${activeItem.id}`}
                      className="inline-flex items-center gap-1 text-xs font-medium text-[var(--matcha-deep)] transition-colors hover:text-[var(--ink)]"
                    >
                      <span>Halaman karya</span>
                      <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </Link>
                  </div>
                </div>
              </div>
            )}

            {/* Compact Thumbnail Rail */}
            <div className="mx-auto mt-5 w-full max-w-6xl px-5 sm:px-8">
              <div
                ref={railRef}
                aria-label="Pilihan cepat infografis"
                className="w-full overflow-x-auto py-1.5 no-scrollbar"
              >
                <div className="mx-auto flex w-max items-center gap-2.5 px-1">
                  {filteredItems.map((item, idx) => {
                    const isCurrent = idx === safeIndex;
                    return (
                      <button
                        key={`thumb-${item.id}`}
                        ref={(el) => {
                          thumbRefs.current[idx] = el;
                        }}
                        type="button"
                        onClick={() => {
                          setActiveIndex(idx);
                          setAutoplayTick((t) => t + 1);
                        }}
                        aria-label={`Pilih infografis ${idx + 1}: ${item.title}`}
                        aria-current={isCurrent ? "true" : undefined}
                        className={`group relative h-14 w-22 shrink-0 overflow-hidden rounded-sm border bg-[var(--surface-raised)] transition-all duration-200 sm:h-16 sm:w-25 ${
                          isCurrent
                            ? "border-[var(--matcha-deep)] opacity-100 ring-1 ring-[var(--matcha)]"
                            : "border-[var(--rule)] opacity-60 hover:border-[var(--matcha)] hover:opacity-100"
                        }`}
                      >
                        {item.exists ? (
                          <Image
                            src={item.src}
                            alt=""
                            fill
                            sizes="110px"
                            loading="lazy"
                            placeholder="blur"
                            blurDataURL={item.blurDataURL}
                            className="object-cover"
                          />
                        ) : (
                          <InfographicPlaceholder
                            title={item.title}
                            caseStudy={item.caseStudy}
                            compact
                          />
                        )}
                        <span
                          className={`font-mono-tabular absolute right-1 bottom-1 px-1 py-0.5 text-[10px] ${
                            isCurrent
                              ? "bg-[var(--matcha-deep)] text-[#FAFBF9]"
                              : "bg-[#FAFBF9]/90 text-[var(--ink)]"
                          }`}
                        >
                          {String(idx + 1).padStart(2, "0")}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <p className="mt-2.5 text-center text-xs text-[var(--muted)]">
                <span className="sm:hidden">
                  Geser kartu · Ketuk gambar untuk memperbesar
                </span>
                <span className="hidden sm:inline">
                  Geser atau gunakan tombol panah · Klik gambar tengah untuk
                  memperbesar
                </span>
              </p>
            </div>
          </div>
        )}

        <InfographicLightbox
          items={filteredItems}
          activeIndex={safeIndex}
          isOpen={lightboxOpen}
          onClose={() => setLightboxOpen(false)}
          onNavigate={(idx) => {
            setActiveIndex(idx);
            setAutoplayTick((t) => t + 1);
          }}
        />
      </section>
    </LayoutGroup>
  );
}
