"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  Info,
  RotateCcw,
  Users,
  X,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import type { ResolvedInfographic } from "@/lib/types";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { InfographicPlaceholder } from "@/components/ui/InfographicPlaceholder";

interface InfographicLightboxProps {
  items: ResolvedInfographic[];
  activeIndex: number;
  isOpen: boolean;
  onClose: () => void;
  onNavigate: (nextIndex: number) => void;
}

const MIN_ZOOM = 1;
const MAX_ZOOM = 3.5;
const EASE = [0.22, 1, 0.36, 1] as const;

function displayGroupName(group: string): string {
  return !group || group.trim().toUpperCase() === "TODO"
    ? "Mahasiswa Informatika"
    : group;
}

export function InfographicLightbox({
  items,
  activeIndex,
  isOpen,
  onClose,
  onNavigate,
}: InfographicLightboxProps) {
  const reducedMotion = useReducedMotion();
  const item = items[activeIndex];

  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [infoOpenMobile, setInfoOpenMobile] = useState(false);

  const stageRef = useRef<HTMLDivElement>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const dragStartRef = useRef({ x: 0, y: 0, panX: 0, panY: 0 });
  const pinchStartRef = useRef<{ dist: number; zoom: number } | null>(null);
  const swipeStartXRef = useRef<number | null>(null);

  const resetTransform = useCallback(() => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
  }, []);

  useEffect(() => {
    resetTransform();
  }, [activeIndex, isOpen, resetTransform]);

  const clampPan = useCallback(
    (nx: number, ny: number, targetZoom: number) => {
      const stage = stageRef.current;
      if (!stage || targetZoom <= 1) return { x: 0, y: 0 };
      const maxX = ((targetZoom - 1) * stage.clientWidth) / 2 + 80;
      const maxY = ((targetZoom - 1) * stage.clientHeight) / 2 + 80;
      return {
        x: Math.min(maxX, Math.max(-maxX, nx)),
        y: Math.min(maxY, Math.max(-maxY, ny)),
      };
    },
    []
  );

  const applyZoom = useCallback(
    (deltaOrValue: number, absolute = false) => {
      setZoom((prev) => {
        const next = absolute
          ? Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, deltaOrValue))
          : Math.min(
              MAX_ZOOM,
              Math.max(MIN_ZOOM, +(prev + deltaOrValue).toFixed(2))
            );
        if (next <= 1.01) {
          setPan({ x: 0, y: 0 });
          return 1;
        }
        setPan((p) => clampPan(p.x, p.y, next));
        return next;
      });
    },
    [clampPan]
  );

  const handlePrev = useCallback(() => {
    if (items.length <= 1) return;
    onNavigate((activeIndex - 1 + items.length) % items.length);
  }, [activeIndex, items.length, onNavigate]);

  const handleNext = useCallback(() => {
    if (items.length <= 1) return;
    onNavigate((activeIndex + 1) % items.length);
  }, [activeIndex, items.length, onNavigate]);

  useEffect(() => {
    if (!isOpen) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.setTimeout(() => closeBtnRef.current?.focus(), 60);

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onClose();
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        handlePrev();
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        handleNext();
      } else if (e.key === "+" || e.key === "=") {
        e.preventDefault();
        applyZoom(0.4);
      } else if (e.key === "-") {
        e.preventDefault();
        applyZoom(-0.4);
      } else if (e.key === "0") {
        e.preventDefault();
        resetTransform();
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [isOpen, onClose, handlePrev, handleNext, applyZoom, resetTransform]);

  const handleWheel = (e: React.WheelEvent) => {
    e.preventDefault();
    const delta = e.deltaY < 0 ? 0.28 : -0.28;
    applyZoom(delta);
  };

  const handlePointerDown = (e: React.PointerEvent) => {
    if (e.pointerType === "touch") return;
    if (zoom <= 1) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    setIsDragging(true);
    dragStartRef.current = {
      x: e.clientX,
      y: e.clientY,
      panX: pan.x,
      panY: pan.y,
    };
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (e.pointerType === "touch" || !isDragging) return;
    const dx = e.clientX - dragStartRef.current.x;
    const dy = e.clientY - dragStartRef.current.y;
    setPan(
      clampPan(
        dragStartRef.current.panX + dx,
        dragStartRef.current.panY + dy,
        zoom
      )
    );
  };

  const handlePointerUp = (e: React.PointerEvent) => {
    if (e.pointerType === "touch") return;
    setIsDragging(false);
  };

  const getTouchDistance = (touches: React.TouchList) => {
    const dx = touches[0].clientX - touches[1].clientX;
    const dy = touches[0].clientY - touches[1].clientY;
    return Math.hypot(dx, dy);
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    if (e.touches.length === 2) {
      pinchStartRef.current = {
        dist: getTouchDistance(e.touches),
        zoom,
      };
      swipeStartXRef.current = null;
    } else if (e.touches.length === 1) {
      if (zoom > 1) {
        setIsDragging(true);
        dragStartRef.current = {
          x: e.touches[0].clientX,
          y: e.touches[0].clientY,
          panX: pan.x,
          panY: pan.y,
        };
      } else {
        swipeStartXRef.current = e.touches[0].clientX;
      }
    }
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (e.touches.length === 2 && pinchStartRef.current) {
      const dist = getTouchDistance(e.touches);
      const ratio = dist / (pinchStartRef.current.dist || 1);
      applyZoom(pinchStartRef.current.zoom * ratio, true);
    } else if (e.touches.length === 1 && isDragging && zoom > 1) {
      const dx = e.touches[0].clientX - dragStartRef.current.x;
      const dy = e.touches[0].clientY - dragStartRef.current.y;
      setPan(
        clampPan(
          dragStartRef.current.panX + dx,
          dragStartRef.current.panY + dy,
          zoom
        )
      );
    }
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (e.touches.length < 2) {
      pinchStartRef.current = null;
    }
    if (e.touches.length === 0) {
      setIsDragging(false);
      if (swipeStartXRef.current !== null && zoom <= 1) {
        const endX = e.changedTouches[0]?.clientX ?? swipeStartXRef.current;
        const delta = endX - swipeStartXRef.current;
        if (Math.abs(delta) > 55) {
          if (delta > 0) handlePrev();
          else handleNext();
        }
      }
      swipeStartXRef.current = null;
    }
  };

  const handleDoubleClick = () => {
    if (zoom > 1.15) {
      resetTransform();
    } else {
      applyZoom(2.15, true);
    }
  };

  if (!item) return null;

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label={`Detail infografis: ${item.title}`}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: reducedMotion ? 0.01 : 0.22, ease: EASE }}
          className="fixed inset-0 z-[75] flex flex-col bg-[#FAFBF9]/98"
        >
          {/* Top bar */}
          <div className="relative z-30 flex items-center justify-between gap-3 border-b border-[var(--rule)] bg-[var(--surface-raised)] px-4 py-3 sm:px-6">
            <div className="flex min-w-0 items-center gap-3">
              <span className="font-mono-tabular shrink-0 rounded-sm border border-[var(--rule)] bg-[var(--surface)] px-2.5 py-1 text-xs">
                <span className="font-medium text-[var(--matcha-deep)]">
                  {String(activeIndex + 1).padStart(2, "0")}
                </span>
                <span className="text-[var(--muted)]">
                  {" "}
                  / {String(items.length).padStart(2, "0")}
                </span>
              </span>
              <span className="hidden truncate text-sm font-medium text-[var(--ink)] sm:inline">
                {item.title}
              </span>
            </div>

            <div className="flex items-center gap-1.5 sm:gap-2">
              <div className="flex items-center rounded-sm border border-[var(--rule)] bg-[var(--surface)] p-0.5">
                <button
                  type="button"
                  onClick={() => applyZoom(-0.4)}
                  disabled={zoom <= MIN_ZOOM}
                  aria-label="Perkecil gambar"
                  className="flex h-8 w-8 items-center justify-center rounded-sm text-[var(--ink)] transition-colors hover:bg-[var(--surface-raised)] disabled:opacity-35"
                >
                  <ZoomOut className="h-4 w-4" />
                </button>
                <span className="font-mono-tabular min-w-[3.2rem] text-center text-xs font-medium text-[var(--matcha-deep)]">
                  {Math.round(zoom * 100)}%
                </span>
                <button
                  type="button"
                  onClick={() => applyZoom(0.4)}
                  disabled={zoom >= MAX_ZOOM}
                  aria-label="Perbesar gambar"
                  className="flex h-8 w-8 items-center justify-center rounded-sm text-[var(--ink)] transition-colors hover:bg-[var(--surface-raised)] disabled:opacity-35"
                >
                  <ZoomIn className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={resetTransform}
                  aria-label="Kembalikan ukuran awal"
                  className="flex h-8 w-8 items-center justify-center rounded-sm text-[var(--muted)] transition-colors hover:bg-[var(--surface-raised)] hover:text-[var(--ink)]"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                </button>
              </div>

              <button
                type="button"
                onClick={() => setInfoOpenMobile((v) => !v)}
                aria-label="Tampilkan atau sembunyikan informasi"
                className="flex h-9 w-9 items-center justify-center rounded-sm border border-[var(--rule)] bg-[var(--surface)] text-[var(--ink)] lg:hidden"
              >
                <Info className="h-4 w-4" />
              </button>

              <button
                ref={closeBtnRef}
                type="button"
                onClick={onClose}
                aria-label="Tutup tampilan layar penuh"
                className="flex h-9 items-center gap-1.5 rounded-sm border border-[var(--rule-strong)] bg-[var(--surface-raised)] px-3.5 text-xs font-medium text-[var(--ink)] transition-colors duration-200 hover:border-[var(--matcha-deep)]"
              >
                <X className="h-4 w-4" />
                <span className="hidden sm:inline">Tutup</span>
              </button>
            </div>
          </div>

          {/* Main body */}
          <div className="relative flex min-h-0 flex-1 flex-col lg:flex-row">
            {/* Image Stage */}
            <div
              ref={stageRef}
              onWheel={handleWheel}
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onPointerCancel={handlePointerUp}
              onTouchStart={handleTouchStart}
              onTouchMove={handleTouchMove}
              onTouchEnd={handleTouchEnd}
              onDoubleClick={handleDoubleClick}
              data-cursor="zoom"
              data-cursor-label={zoom > 1 ? "GESER" : "ZOOM"}
              className={`relative flex flex-1 touch-none items-center justify-center overflow-hidden bg-[var(--bg)] p-4 select-none sm:p-8 ${
                zoom > 1
                  ? isDragging
                    ? "cursor-grabbing"
                    : "cursor-grab"
                  : "cursor-zoom-in"
              }`}
            >
              {items.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      handlePrev();
                    }}
                    aria-label="Infografis sebelumnya"
                    className="absolute top-1/2 left-3 z-20 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-sm border border-[var(--rule-strong)] bg-[var(--surface-raised)]/95 text-[var(--ink)] shadow-sm transition-colors duration-200 hover:border-[var(--matcha-deep)] sm:left-6"
                  >
                    <ChevronLeft className="h-5 w-5" />
                  </button>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleNext();
                    }}
                    aria-label="Infografis berikutnya"
                    className="absolute top-1/2 right-3 z-20 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-sm border border-[var(--rule-strong)] bg-[var(--surface-raised)]/95 text-[var(--ink)] shadow-sm transition-colors duration-200 hover:border-[var(--matcha-deep)] sm:right-6"
                  >
                    <ChevronRight className="h-5 w-5" />
                  </button>
                </>
              )}

              <motion.div
                layoutId={
                  reducedMotion ? undefined : `infographic-frame-${item.id}`
                }
                transition={{ duration: 0.34, ease: EASE }}
                style={{
                  transform: `translate3d(${pan.x}px, ${pan.y}px, 0) scale(${zoom})`,
                  transition: isDragging
                    ? "none"
                    : "transform 180ms cubic-bezier(0.22, 1, 0.36, 1)",
                }}
                className="relative flex max-h-full max-w-full items-center justify-center overflow-hidden rounded-sm border border-[var(--rule)] bg-[var(--surface-raised)] shadow-md"
              >
                {item.exists ? (
                  <Image
                    src={item.src}
                    alt={item.title}
                    width={item.width}
                    height={item.height}
                    placeholder="blur"
                    blurDataURL={item.blurDataURL}
                    sizes="(max-width: 1024px) 95vw, 72vw"
                    className="max-h-[calc(100svh-140px)] w-auto max-w-full object-contain"
                    draggable={false}
                    priority
                  />
                ) : (
                  <div className="h-[52vh] w-[min(78vw,680px)]">
                    <InfographicPlaceholder
                      title={item.title}
                      caseStudy={item.caseStudy}
                    />
                  </div>
                )}
              </motion.div>

              <div className="pointer-events-none absolute bottom-3 left-1/2 z-20 -translate-x-1/2 rounded-sm border border-[var(--rule)] bg-[var(--surface-raised)]/95 px-3.5 py-1 text-center text-xs text-[var(--muted)] sm:whitespace-nowrap">
                <span className="hidden sm:inline">
                  Scroll atau klik ganda untuk memperbesar · Tarik untuk
                  menggeser
                </span>
                <span className="sm:hidden">
                  Cubit untuk memperbesar · Geser kiri/kanan untuk pindah
                </span>
              </div>
            </div>

            {/* Clean Info Sidebar */}
            <aside
              className={`border-t border-[var(--rule)] bg-[var(--surface)] p-6 lg:flex lg:w-[340px] lg:shrink-0 lg:flex-col lg:justify-between lg:border-t-0 lg:border-l xl:w-[370px] ${
                infoOpenMobile
                  ? "block max-h-[45vh] overflow-y-auto"
                  : "hidden lg:flex"
              }`}
            >
              <div>
                <div className="mb-4 flex flex-wrap items-center gap-2 text-xs">
                  <span className="rounded-sm bg-[var(--matcha-soft)] px-2.5 py-1 font-medium text-[var(--matcha-deep)]">
                    {item.role}
                  </span>
                  <span className="rounded-sm border border-[var(--rule)] bg-[var(--surface-raised)] px-2.5 py-1 text-[var(--ink)]">
                    {item.caseStudy}
                  </span>
                </div>

                <h3 className="font-display text-2xl leading-[1.15] font-medium text-[var(--ink)] sm:text-3xl">
                  {item.title}
                </h3>

                <div className="hairline-rule my-4" />

                <p className="text-sm leading-relaxed text-[var(--muted)]">
                  {item.summary}
                </p>

                <div className="mt-5 flex items-center justify-between gap-3 rounded-sm border border-[var(--rule)] bg-[var(--surface-raised)] px-4 py-3 text-xs">
                  <span className="flex items-center gap-1.5 text-[var(--muted)]">
                    <Users className="h-3.5 w-3.5 text-[var(--matcha-deep)]" />
                    Kelompok
                  </span>
                  <span className="font-medium text-[var(--ink)]">
                    {displayGroupName(item.group)}
                  </span>
                </div>

                <Link
                  href={`/karya/${item.id}`}
                  onClick={onClose}
                  className="mt-3 flex items-center justify-between rounded-sm border border-[var(--rule)] bg-[var(--surface-raised)] px-4 py-2.5 text-xs font-medium text-[var(--matcha-deep)] transition-colors hover:border-[var(--matcha)] hover:text-[var(--ink)]"
                >
                  <span>Buka halaman ringkasan karya</span>
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </div>

              <div className="mt-6 flex items-center justify-between gap-2.5 border-t border-[var(--rule)] pt-4">
                <button
                  type="button"
                  onClick={handlePrev}
                  disabled={items.length <= 1}
                  className="flex flex-1 items-center justify-center gap-1.5 rounded-sm border border-[var(--rule-strong)] bg-[var(--surface-raised)] py-2.5 text-xs font-medium text-[var(--ink)] transition-colors duration-200 hover:border-[var(--matcha-deep)] disabled:opacity-35"
                >
                  <ChevronLeft className="h-4 w-4" />
                  Sebelumnya
                </button>
                <button
                  type="button"
                  onClick={handleNext}
                  disabled={items.length <= 1}
                  className="flex flex-1 items-center justify-center gap-1.5 rounded-sm border border-[var(--rule-strong)] bg-[var(--surface-raised)] py-2.5 text-xs font-medium text-[var(--ink)] transition-colors duration-200 hover:border-[var(--matcha-deep)] disabled:opacity-35"
                >
                  Berikutnya
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </aside>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
