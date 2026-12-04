"use client";

import React from "react";
import {
  ArrowUpRight,
  Cloud,
  Cpu,
  Landmark,
  Leaf,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { BOARDROOM_ROLES, type RoleProfile } from "@/data/content";
import type { ResolvedInfographic } from "@/lib/types";

const ROLE_ICONS = {
  cpu: Cpu,
  landmark: Landmark,
  leaf: Leaf,
  sparkles: Sparkles,
  cloud: Cloud,
  shield: ShieldCheck,
};

interface BoardroomSectionProps {
  infographics: ResolvedInfographic[];
  onFilterByRole: (role: string) => void;
}

function RoleEntry({
  profile,
  count,
  onSelect,
}: {
  profile: RoleProfile;
  count: number;
  onSelect: () => void;
}) {
  const Icon = ROLE_ICONS[profile.iconKey];

  return (
    <article className="group flex flex-col justify-between border-r border-b border-[var(--rule)] bg-[var(--surface-raised)] p-5 transition-colors duration-200 hover:bg-[var(--surface)] sm:p-6">
      <div>
        <div className="flex items-center justify-between gap-3">
          <span className="text-xs text-[var(--muted)]">
            {profile.subtitle}
          </span>
          <span className="flex h-8 w-8 items-center justify-center rounded-sm bg-[var(--matcha-soft)] text-[var(--matcha-deep)]">
            <Icon className="h-4 w-4" aria-hidden="true" />
          </span>
        </div>

        <h3 className="font-display mt-3 text-2xl font-medium text-[var(--ink)]">
          {profile.role}
        </h3>

        <p className="mt-2.5 text-sm leading-relaxed text-[var(--muted)]">
          {profile.mandate}
        </p>
      </div>

      <div className="mt-5 flex flex-col gap-2.5 border-t border-[var(--rule)] pt-3.5">
        <p className="text-xs text-[var(--muted)]">
          Fokus utama:{" "}
          <span className="font-medium text-[var(--ink)]">
            {profile.keyLever}
          </span>
        </p>

        {count > 0 ? (
          <button
            type="button"
            onClick={onSelect}
            data-cursor="filter"
            data-cursor-label="LIHAT"
            className="inline-flex w-fit items-center gap-1 text-xs font-medium text-[var(--matcha-deep)] transition-colors duration-200 hover:text-[var(--ink)]"
          >
            <span>Lihat {count} karya terkait</span>
            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        ) : (
          <p className="text-xs text-[var(--muted)]">
            Belum ada karya untuk peran ini
          </p>
        )}
      </div>
    </article>
  );
}

export function BoardroomSection({
  infographics,
  onFilterByRole,
}: BoardroomSectionProps) {
  return (
    <section
      id="peran"
      aria-labelledby="peran-heading"
      className="relative w-full overflow-hidden border-t border-[var(--rule)] bg-[var(--bg)] py-14 sm:py-18"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        {/* Proportional top header — zero empty dead side column */}
        <div className="mb-8 grid grid-cols-12 items-end gap-5">
          <div className="col-span-12 lg:col-span-6">
            <p className="mb-2 text-xs font-medium text-[var(--matcha-deep)]">
              Perspektif peran
            </p>
            <h2
              id="peran-heading"
              className="font-display text-3xl leading-[1.08] font-medium text-[var(--ink)] sm:text-4xl lg:text-[3rem]"
            >
              Enam sudut pandang pengambilan keputusan.
            </h2>
          </div>

          <div className="col-span-12 lg:col-span-5 lg:col-start-8">
            <p className="text-sm leading-relaxed text-[var(--muted)]">
              Solusi teknologi hijau memerlukan kerja sama lintas peran — dari
              perancangan sistem, perhitungan biaya, kebijakan lingkungan,
              hingga pemeriksaan dampak nyata.
            </p>
          </div>
        </div>

        {/* Clean 3x2 ruled architectural grid spanning all 12 columns */}
        <div className="grid grid-cols-1 border-t border-l border-[var(--rule)] sm:grid-cols-2 lg:grid-cols-3">
          {BOARDROOM_ROLES.map((profile) => {
            const count = infographics.filter(
              (item) => item.role === profile.role
            ).length;
            return (
              <RoleEntry
                key={profile.role}
                profile={profile}
                count={count}
                onSelect={() => onFilterByRole(profile.role)}
              />
            );
          })}
        </div>
      </div>
    </section>
  );
}
