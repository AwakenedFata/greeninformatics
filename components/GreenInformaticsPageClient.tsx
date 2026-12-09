"use client";

import { useMemo, useState } from "react";
import type { ResolvedInfographic } from "@/lib/types";
import {
  SmoothScrollProvider,
  useSmoothScroll,
} from "@/components/providers/SmoothScrollProvider";
import { CustomCursor } from "@/components/ui/CustomCursor";
import { PageReveal } from "@/components/ui/PageReveal";
import { Navbar } from "@/components/ui/Navbar";
import { HeroSection } from "@/components/sections/HeroSection";
import { ManifestoSection } from "@/components/sections/ManifestoSection";
import { MissionSection } from "@/components/sections/MissionSection";
import {
  ShowcaseSection,
  type ShowcaseFilterState,
} from "@/components/sections/ShowcaseSection";
import { BoardroomSection } from "@/components/sections/BoardroomSection";
import { FooterSection } from "@/components/sections/FooterSection";

interface GreenInformaticsPageClientProps {
  infographics: ResolvedInfographic[];
}

function GreenInformaticsPageContent({
  infographics,
}: GreenInformaticsPageClientProps) {
  const { scrollTo } = useSmoothScroll();
  const [showcaseFilter, setShowcaseFilter] = useState<ShowcaseFilterState>({
    type: "all",
    value: "",
  });

  const countsByCaseStudy = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const item of infographics) {
      counts[item.caseStudy] = (counts[item.caseStudy] ?? 0) + 1;
    }
    return counts;
  }, [infographics]);

  const handleSelectCaseStudy = (caseStudy: string) => {
    setShowcaseFilter({ type: "caseStudy", value: caseStudy });
    scrollTo("#showcase", -32);
  };

  const handleSelectRole = (role: string) => {
    setShowcaseFilter({ type: "role", value: role });
    scrollTo("#showcase", -32);
  };

  return (
    <>
      <PageReveal />
      <CustomCursor />
      <Navbar totalWorks={infographics.length} />

      <main id="main-content">
        <HeroSection infographics={infographics} />
        <ManifestoSection />
        <MissionSection
          countsByCaseStudy={countsByCaseStudy}
          onSelectCaseStudy={handleSelectCaseStudy}
        />
        <ShowcaseSection
          infographics={infographics}
          filter={showcaseFilter}
          onFilterChange={setShowcaseFilter}
        />
        <BoardroomSection
          infographics={infographics}
          onFilterByRole={handleSelectRole}
        />
      </main>

      <FooterSection infographics={infographics} />
    </>
  );
}

export function GreenInformaticsPageClient({
  infographics,
}: GreenInformaticsPageClientProps) {
  return (
    <SmoothScrollProvider>
      <GreenInformaticsPageContent infographics={infographics} />
    </SmoothScrollProvider>
  );
}
