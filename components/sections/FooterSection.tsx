"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowUp } from "lucide-react";
import type { ResolvedInfographic } from "@/lib/types";
import { useSmoothScroll } from "@/components/providers/SmoothScrollProvider";
import { MagneticButton } from "@/components/ui/MagneticButton";

interface PageFootprint {
  kb: number;
  gramsCo2: number;
  measured: boolean;
}

interface FooterSectionProps {
  infographics?: ResolvedInfographic[];
}

export function FooterSection({ infographics = [] }: FooterSectionProps) {
  const { scrollTo } = useSmoothScroll();
  const [footprint, setFootprint] = useState<PageFootprint>({
    kb: 0,
    gramsCo2: 0,
    measured: false,
  });

  useEffect(() => {
    const measure = () => {
      if (typeof performance === "undefined") return;
      const navEntries = performance.getEntriesByType(
        "navigation"
      ) as PerformanceNavigationTiming[];
      const resourceEntries = performance.getEntriesByType(
        "resource"
      ) as PerformanceResourceTiming[];

      let totalBytes = 0;
      for (const entry of navEntries) {
        totalBytes += entry.transferSize || entry.encodedBodySize || 0;
      }
      for (const entry of resourceEntries) {
        totalBytes += entry.transferSize || entry.encodedBodySize || 0;
      }

      if (totalBytes > 0) {
        const kb = totalBytes / 1024;
        const mb = kb / 1024;
        const gramsCo2 = Math.max(0.01, mb * 0.36);
        setFootprint({ kb, gramsCo2, measured: true });
      }
    };

    const timer1 = window.setTimeout(measure, 1200);
    const timer2 = window.setTimeout(measure, 3200);
    return () => {
      window.clearTimeout(timer1);
      window.clearTimeout(timer2);
    };
  }, []);

  const formattedWeight = footprint.measured
    ? footprint.kb >= 1024
      ? `${(footprint.kb / 1024).toFixed(2).replace(".", ",")} MB`
      : `${Math.round(footprint.kb).toLocaleString("id-ID")} KB`
    : "—";

  const formattedCo2 = footprint.measured
    ? `${footprint.gramsCo2.toFixed(2).replace(".", ",")} g CO₂`
    : "—";

  return (
    <footer className="relative w-full overflow-hidden border-t border-[var(--rule)] bg-[var(--surface)] pt-12 pb-8">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="grid grid-cols-12 gap-y-8 pb-8 md:gap-x-8">
          {/* Course Identity */}
          <div className="col-span-12 md:col-span-5">
            <p className="font-display text-2xl font-medium text-[var(--ink)] sm:text-3xl">
              GreenInformatics
            </p>
            <p className="mt-2 text-sm font-medium text-[var(--matcha-deep)]">
              Green Computing &amp; Sustainable AI
            </p>
            <p className="mt-1.5 max-w-sm text-sm leading-relaxed text-[var(--muted)]">
              Dibuat oleh mahasiswa Informatika — pameran infografis tentang
              teknologi yang lebih hemat energi dan peduli lingkungan.
            </p>
          </div>

          {/* Clean Credits */}
          <div className="col-span-12 md:col-span-4">
            <h3 className="text-xs font-medium text-[var(--matcha-deep)]">
              Informasi pameran
            </h3>
            <dl className="mt-3 space-y-2.5 text-sm text-[var(--ink)]">
              <div>
                <dt className="text-xs text-[var(--muted)]">Mata kuliah</dt>
                <dd>Green Computing &amp; Sustainable AI</dd>
              </div>
              <div>
                <dt className="text-xs text-[var(--muted)]">Program studi</dt>
                <dd>Informatika</dd>
              </div>
              <div>
                <dt className="text-xs text-[var(--muted)]">Kontributor</dt>
                <dd>Mahasiswa Informatika</dd>
              </div>
            </dl>
          </div>

          {/* Back to Top & Simple Page Footprint */}
          <div className="col-span-12 flex flex-col items-start gap-4 md:col-span-3 md:items-end">
            <MagneticButton
              variant="secondary"
              onClick={() => scrollTo(0)}
              ariaLabel="Kembali ke bagian atas halaman"
              cursorLabel="ATAS"
            >
              <span>Kembali ke atas</span>
              <ArrowUp className="h-4 w-4 text-[var(--matcha-deep)]" />
            </MagneticButton>

            <div
              className="w-full rounded-sm border border-[var(--rule)] bg-[var(--surface-raised)] p-3.5 md:max-w-[260px]"
              aria-label="Estimasi ukuran dan jejak energi halaman"
            >
              <p className="border-b border-[var(--rule)] pb-2 text-xs font-medium text-[var(--matcha-deep)]">
                Jejak halaman ini
              </p>

              <div className="mt-2.5 flex items-baseline justify-between gap-2">
                <div>
                  <p className="text-[11px] text-[var(--muted)]">
                    Ukuran halaman
                  </p>
                  <p className="font-mono-tabular mt-0.5 text-sm font-medium text-[var(--ink)]">
                    {formattedWeight}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-[11px] text-[var(--muted)]">
                    Estimasi emisi
                  </p>
                  <p className="font-mono-tabular mt-0.5 text-sm font-medium text-[var(--matcha-deep)]">
                    {formattedCo2}
                  </p>
                </div>
              </div>

              <p className="mt-2.5 border-t border-[var(--rule)] pt-2 text-[11px] leading-snug text-[var(--muted)]">
                Dirancang ringan untuk membantu menghemat data dan energi.
              </p>
            </div>
          </div>
        </div>

        {/* Clean Catalog Links for Direct Search Engine Discovery */}
        {infographics.length > 0 && (
          <nav
            aria-label="Indeks karya infografis"
            className="border-t border-[var(--rule)] py-5"
          >
            <p className="mb-2.5 text-xs font-medium text-[var(--matcha-deep)]">
              Indeks karya infografis
            </p>
            <ul className="flex flex-wrap gap-x-5 gap-y-1.5 text-xs text-[var(--muted)]">
              {infographics.map((item) => (
                <li key={item.id}>
                  <Link
                    href={`/karya/${item.id}`}
                    className="transition-colors hover:text-[var(--matcha-deep)] hover:underline"
                  >
                    {item.title}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        )}

        <div className="hairline-rule" />
        <div className="mt-5 flex flex-col items-center justify-between gap-2 text-xs text-[var(--muted)] sm:flex-row">
          <p>
            © {new Date().getFullYear()} GreenInformatics · Dibuat oleh
            mahasiswa Informatika.
          </p>
          <p>Teknologi canggih, sumber daya lebih sedikit.</p>
        </div>
      </div>
    </footer>
  );
}
