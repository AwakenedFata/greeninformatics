"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Menu, X } from "lucide-react";
import { useSmoothScroll } from "@/components/providers/SmoothScrollProvider";
import { INFOGRAPHICS } from "@/data/infographics";

const NAV_LINKS = [
  { label: "Manifesto", href: "#manifesto" },
  { label: "Studi kasus", href: "#studi-kasus" },
  { label: "Galeri", href: "#showcase" },
  { label: "Peran", href: "#peran" },
];

interface NavbarProps {
  totalWorks?: number;
}

export function Navbar({ totalWorks = INFOGRAPHICS.length }: NavbarProps) {
  const { scrollTo } = useSmoothScroll();
  const [scrolled, setScrolled] = useState(false);
  const [progress, setProgress] = useState(0);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 20);
      const max =
        document.documentElement.scrollHeight - window.innerHeight || 1;
      setProgress(Math.min(1, Math.max(0, y / max)));
    };

    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const handleNav = (href: string) => {
    setMenuOpen(false);
    scrollTo(href, -44);
  };

  return (
    <>
      <header
        className={`fixed top-0 right-0 left-0 z-50 transition-colors duration-200 ${scrolled
          ? "border-b border-[var(--rule)] bg-[var(--bg)] py-3"
          : "bg-[var(--bg)]/85 py-4 backdrop-blur-xs"
          }`}
      >
        <div className="mx-auto grid max-w-7xl grid-cols-12 items-center px-5 sm:px-8">
          <div className="col-span-6 md:col-span-3">
            <a
              href="#top"
              onClick={(e) => {
                e.preventDefault();
                scrollTo(0);
              }}
              className="inline-flex items-center gap-2 text-[var(--ink)] transition-colors hover:text-[var(--matcha-deep)]"
              aria-label="GreenInformatics — Kembali ke atas"
            >
              <span className="font-display text-xl font-medium tracking-[0.02em] sm:text-2xl">
                GreenInformatics
              </span>
            </a>
          </div>

          <nav
            aria-label="Navigasi utama"
            className="hidden items-center justify-center gap-7 md:col-span-6 md:flex"
          >
            {NAV_LINKS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={(e) => {
                  e.preventDefault();
                  handleNav(item.href);
                }}
                className="py-1 text-sm text-[var(--muted)] transition-colors duration-200 hover:text-[var(--ink)]"
              >
                {item.label}
              </a>
            ))}
          </nav>

          <div className="col-span-6 flex items-center justify-end gap-3 md:col-span-3">
            <button
              type="button"
              onClick={() => handleNav("#showcase")}
              className="hidden items-center gap-1.5 rounded-sm border border-[var(--rule)] bg-[var(--surface)] px-3.5 py-1.5 text-xs font-medium text-[var(--ink)] transition-colors duration-200 hover:border-[var(--matcha)] hover:bg-[var(--matcha-soft)]/70 md:inline-flex"
            >
              <span className="font-mono-tabular text-[var(--matcha-deep)]">
                {totalWorks}
              </span>
              <span>Karya</span>
            </button>

            <button
              type="button"
              onClick={() => setMenuOpen((prev) => !prev)}
              className="flex h-9 w-9 items-center justify-center rounded-sm border border-[var(--rule)] bg-[var(--surface-raised)] text-[var(--ink)] md:hidden"
              aria-label={menuOpen ? "Tutup menu navigasi" : "Buka menu navigasi"}
              aria-expanded={menuOpen}
            >
              {menuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
          </div>
        </div>

        {/* Subtle 1px matcha reading progress bar */}
        <div
          aria-hidden="true"
          className="absolute right-0 bottom-0 left-0 h-px bg-transparent"
        >
          <div
            className="h-full origin-left bg-[var(--matcha)]"
            style={{ transform: `scaleX(${progress})` }}
          />
        </div>
      </header>

      <AnimatePresence>
        {menuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
            className="fixed inset-x-4 top-[60px] z-50 rounded-sm border border-[var(--rule)] bg-[var(--surface-raised)] p-4 shadow-md md:hidden"
          >
            <nav
              aria-label="Navigasi seluler"
              className="flex flex-col divide-y divide-[var(--rule)]"
            >
              {NAV_LINKS.map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  onClick={(e) => {
                    e.preventDefault();
                    handleNav(item.href);
                  }}
                  className="py-3 text-sm text-[var(--ink)] transition-colors hover:text-[var(--matcha-deep)]"
                >
                  {item.label}
                </a>
              ))}
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
