"use client";

interface InfographicPlaceholderProps {
  title: string;
  file?: string;
  caseStudy?: string;
  compact?: boolean;
  className?: string;
}

export function InfographicPlaceholder({
  title,
  caseStudy,
  compact = false,
  className = "",
}: InfographicPlaceholderProps) {
  return (
    <div
      className={`relative flex h-full w-full flex-col items-center justify-center overflow-hidden bg-[var(--surface)] text-center ${
        compact ? "p-3" : "p-6"
      } ${className}`}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-3 border border-[var(--rule)]"
      />

      <div className="relative z-10 flex flex-col items-center gap-1.5">
        {!compact && caseStudy && (
          <span className="text-xs font-medium text-[var(--matcha-deep)]">
            {caseStudy}
          </span>
        )}
        <p
          className={`font-display text-[var(--ink)] ${
            compact
              ? "line-clamp-2 text-xs leading-tight"
              : "max-w-xs text-xl leading-snug"
          }`}
        >
          {title}
        </p>
        {!compact && (
          <p className="mt-1 text-xs text-[var(--muted)]">
            Gambar infografis belum tersedia
          </p>
        )}
      </div>
    </div>
  );
}
