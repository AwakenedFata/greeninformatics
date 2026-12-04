"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useReducedMotion } from "@/hooks/useReducedMotion";

gsap.registerPlugin(ScrollTrigger);

export function ManifestoSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const heavyPhraseRef = useRef<HTMLSpanElement>(null);
  const clauseOneRef = useRef<HTMLParagraphElement>(null);
  const clauseTwoLeadRef = useRef<HTMLSpanElement>(null);
  const lightPhraseRef = useRef<HTMLSpanElement>(null);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    const section = sectionRef.current;
    const heavyEl = heavyPhraseRef.current;
    const clauseOneEl = clauseOneRef.current;
    const clauseTwoLeadEl = clauseTwoLeadRef.current;
    const lightEl = lightPhraseRef.current;

    if (!section || !heavyEl || !clauseOneEl || !clauseTwoLeadEl || !lightEl) {
      return;
    }

    if (reducedMotion) {
      heavyEl.style.fontVariationSettings = '"wght" 740, "opsz" 72';
      lightEl.style.fontVariationSettings = '"wght" 300, "opsz" 24';
      gsap.set(clauseOneEl, { opacity: 0.62 });
      gsap.set(clauseTwoLeadEl, { opacity: 1 });
      gsap.set(lightEl, {
        scale: 0.74,
        letterSpacing: "-0.025em",
        color: "#3F5D37",
        opacity: 1,
      });
      return;
    }

    const ctx = gsap.context(() => {
      const state = {
        heavyWeight: 760,
        lightWeight: 740,
      };

      heavyEl.style.fontVariationSettings = '"wght" 760, "opsz" 72';
      lightEl.style.fontVariationSettings = '"wght" 740, "opsz" 72';
      gsap.set(heavyEl, {
        scale: 1.04,
        letterSpacing: "0.005em",
        transformOrigin: "left bottom",
      });
      gsap.set(clauseOneEl, { opacity: 1 });
      gsap.set(clauseTwoLeadEl, { opacity: 0.35, y: 10 });
      gsap.set(lightEl, {
        scale: 1.02,
        letterSpacing: "0.012em",
        opacity: 0.35,
        y: 12,
        color: "#1F261F",
        transformOrigin: "left top",
      });

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: section,
          start: "top top",
          end: "+=65%",
          pin: true,
          scrub: 0.4,
          anticipatePin: 1,
          invalidateOnRefresh: true,
        },
      });

      tl.to(
        state,
        {
          heavyWeight: 520,
          duration: 0.42,
          ease: "none",
          onUpdate: () => {
            heavyEl.style.fontVariationSettings = `"wght" ${Math.round(
              state.heavyWeight
            )}, "opsz" 72`;
          },
        },
        0
      )
        .to(
          heavyEl,
          {
            scale: 1,
            letterSpacing: "-0.015em",
            duration: 0.42,
            ease: "none",
          },
          0
        )
        .to(
          clauseOneEl,
          {
            opacity: 0.56,
            duration: 0.42,
            ease: "none",
          },
          0.08
        )
        .to(
          clauseTwoLeadEl,
          {
            opacity: 1,
            y: 0,
            duration: 0.36,
            ease: "none",
          },
          0.16
        )
        .to(
          lightEl,
          {
            opacity: 1,
            y: 0,
            scale: 0.74,
            letterSpacing: "-0.025em",
            color: "#3F5D37",
            duration: 0.6,
            ease: "none",
          },
          0.3
        )
        .to(
          state,
          {
            lightWeight: 300,
            duration: 0.6,
            ease: "none",
            onUpdate: () => {
              const w = Math.round(state.lightWeight);
              lightEl.style.fontVariationSettings = `"wght" ${w}, "opsz" ${Math.round(
                24 + ((w - 300) / 440) * 48
              )}`;
            },
          },
          0.3
        );
    }, section);

    return () => ctx.revert();
  }, [reducedMotion]);

  return (
    <section
      id="manifesto"
      ref={sectionRef}
      aria-labelledby="manifesto-heading"
      className="relative flex min-h-[76svh] w-full items-center overflow-hidden border-t border-[var(--rule)] bg-[var(--surface)] py-14 sm:min-h-[82svh] sm:py-16"
    >
      <div className="mx-auto grid w-full max-w-7xl grid-cols-12 gap-y-7 px-5 sm:px-8">
        <div className="col-span-12 border-b border-[var(--rule)] pb-3.5">
          <h2
            id="manifesto-heading"
            className="text-xs font-medium text-[var(--matcha-deep)]"
          >
            Prinsip utama
          </h2>
        </div>

        <blockquote className="col-span-12 lg:col-span-10">
          <p
            ref={clauseOneRef}
            className="font-display text-3xl leading-[1.14] font-normal tracking-[-0.02em] text-[var(--ink)] sm:text-5xl lg:text-[3.75rem]"
          >
            Jangan bangga hanya karena mampu membuat{" "}
            <span
              ref={heavyPhraseRef}
              className="inline-block will-change-transform"
              style={{ fontVariationSettings: '"wght" 760, "opsz" 72' }}
            >
              teknologi yang canggih.
            </span>
          </p>

          <p className="font-display mt-6 text-3xl leading-[1.14] font-normal tracking-[-0.02em] text-[var(--ink)] sm:mt-8 sm:text-5xl lg:ml-12 lg:text-[3.75rem]">
            <span
              ref={clauseTwoLeadRef}
              className="inline-block will-change-transform"
              style={{ fontVariationSettings: '"wght" 540, "opsz" 60' }}
            >
              Banggalah ketika mampu membuat teknologi yang canggih
            </span>{" "}
            <span
              ref={lightPhraseRef}
              className="mt-2.5 block will-change-transform"
              style={{ fontVariationSettings: '"wght" 740, "opsz" 72' }}
            >
              dengan sumber daya yang lebih sedikit.
            </span>
          </p>
        </blockquote>

        <div className="col-span-12 lg:col-span-6 lg:col-start-1 lg:ml-12">
          <p className="max-w-lg text-sm leading-relaxed text-[var(--muted)]">
            Teknologi yang baik bukan hanya pintar, melainkan bijak dalam
            menggunakan listrik, perangkat keras, dan ruang penyimpanan.
          </p>
        </div>
      </div>
    </section>
  );
}
