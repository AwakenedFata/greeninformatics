import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowUpRight, Users } from "lucide-react";
import { getResolvedInfographics } from "@/lib/infographics";
import {
  buildInfographicJsonLd,
  formatGroupForSeo,
  getEncodedInfographicUrl,
} from "@/lib/seo";
import { CASE_STUDIES } from "@/data/content";
import { InfographicPlaceholder } from "@/components/ui/InfographicPlaceholder";

interface PageProps {
  params: Promise<{ id: string }>;
}

export async function generateStaticParams() {
  const infographics = await getResolvedInfographics();
  return infographics.map((item) => ({ id: item.id }));
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { id } = await params;
  const infographics = await getResolvedInfographics();
  const item = infographics.find((entry) => entry.id === id);

  if (!item) {
    return {
      title: "Karya Tidak Ditemukan",
      robots: { index: false, follow: false },
    };
  }

  const imageUrl = item.exists ? getEncodedInfographicUrl(item.file) : undefined;
  const canonicalPath = `/karya/${item.id}`;

  return {
    title: `${item.title} — ${item.caseStudy}`,
    description: item.summary,
    keywords: [
      item.title,
      item.caseStudy,
      item.role,
      "Green Computing",
      "Sustainable AI",
      "Infografis Mahasiswa Informatika",
      "GreenInformatics",
      "greeninformatics",
    ],
    alternates: {
      canonical: canonicalPath,
      languages: {
        "id-ID": canonicalPath,
      },
    },
    openGraph: {
      title: `${item.title} | GreenInformatics`,
      description: item.summary,
      url: canonicalPath,
      siteName: "GreenInformatics",
      type: "article",
      locale: "id_ID",
      ...(imageUrl
        ? {
            images: [
              {
                url: imageUrl,
                width: item.width,
                height: item.height,
                alt: `${item.title} — ${item.caseStudy}`,
              },
            ],
          }
        : {}),
    },
    twitter: {
      card: "summary_large_image",
      title: `${item.title} | GreenInformatics`,
      description: item.summary,
      ...(imageUrl ? { images: [imageUrl] } : {}),
    },
  };
}

export default async function InfographicDetailPage({ params }: PageProps) {
  const { id } = await params;
  const infographics = await getResolvedInfographics();
  const itemIndex = infographics.findIndex((entry) => entry.id === id);
  const item = itemIndex >= 0 ? infographics[itemIndex] : undefined;

  if (!item) {
    notFound();
  }

  const jsonLd = buildInfographicJsonLd(item);
  const relatedCaseStudy = CASE_STUDIES.find(
    (cs) => cs.title === item.caseStudy
  );
  const relatedWorks = infographics
    .filter((entry) => entry.id !== item.id)
    .sort((a, b) => {
      const aMatch =
        a.caseStudy === item.caseStudy || a.role === item.role ? 0 : 1;
      const bMatch =
        b.caseStudy === item.caseStudy || b.role === item.role ? 0 : 1;
      return aMatch - bMatch;
    })
    .slice(0, 3);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <div className="min-h-screen bg-[var(--bg)] text-[var(--ink)]">
        {/* Clean sticky navigation bar */}
        <header className="sticky top-0 z-40 border-b border-[var(--rule)] bg-[var(--bg)]/95 backdrop-blur-xs">
          <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-3.5 sm:px-8">
            <Link
              href="/"
              className="inline-flex items-center gap-2 text-[var(--ink)] transition-colors hover:text-[var(--matcha-deep)]"
            >
              <span
                aria-hidden="true"
                className="h-2 w-2 rounded-full bg-[var(--matcha)]"
              />
              <span className="font-display text-xl font-medium">
                GreenInformatics
              </span>
            </Link>

            <Link
              href="/#showcase"
              className="inline-flex items-center gap-1.5 rounded-sm border border-[var(--rule)] bg-[var(--surface)] px-3.5 py-1.5 text-xs font-medium text-[var(--ink)] transition-colors hover:border-[var(--matcha)] hover:bg-[var(--matcha-soft)]/60"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Kembali ke galeri</span>
            </Link>
          </div>
        </header>

        <main id="main-content" className="mx-auto max-w-6xl px-5 py-10 sm:px-8 sm:py-14">
          {/* Visible semantic breadcrumb */}
          <nav aria-label="Breadcrumb" className="mb-6 text-xs text-[var(--muted)]">
            <ol className="flex flex-wrap items-center gap-2">
              <li>
                <Link
                  href="/"
                  className="transition-colors hover:text-[var(--matcha-deep)]"
                >
                  Beranda
                </Link>
              </li>
              <li aria-hidden="true">/</li>
              <li>
                <Link
                  href="/#showcase"
                  className="transition-colors hover:text-[var(--matcha-deep)]"
                >
                  Galeri
                </Link>
              </li>
              <li aria-hidden="true">/</li>
              <li aria-current="page" className="font-medium text-[var(--ink)]">
                {item.title}
              </li>
            </ol>
          </nav>

          <article className="grid grid-cols-12 gap-8 lg:gap-10">
            {/* Infographic Visual Figure */}
            <figure className="col-span-12 lg:col-span-7">
              <div className="overflow-hidden rounded-sm border border-[var(--rule)] bg-[var(--surface-raised)] p-3 sm:p-4">
                {item.exists ? (
                  <Image
                    src={item.src}
                    alt={`${item.title} — Infografis ${item.caseStudy} oleh ${formatGroupForSeo(item.group)}`}
                    width={item.width}
                    height={item.height}
                    sizes="(max-width: 1024px) 95vw, 680px"
                    placeholder="blur"
                    blurDataURL={item.blurDataURL}
                    priority
                    className="h-auto w-full rounded-sm object-contain"
                  />
                ) : (
                  <div className="aspect-[16/10] w-full">
                    <InfographicPlaceholder
                      title={item.title}
                      caseStudy={item.caseStudy}
                    />
                  </div>
                )}
              </div>
              <figcaption className="mt-3 text-xs text-[var(--muted)]">
                {item.title} · Studi kasus {item.caseStudy}
              </figcaption>
            </figure>

            {/* Editorial Metadata & Context */}
            <div className="col-span-12 flex flex-col justify-between lg:col-span-5">
              <div>
                <div className="mb-4 flex flex-wrap items-center gap-2 text-xs">
                  <span className="rounded-sm bg-[var(--matcha-soft)] px-2.5 py-1 font-medium text-[var(--matcha-deep)]">
                    {item.role}
                  </span>
                  <span className="rounded-sm border border-[var(--rule)] bg-[var(--surface)] px-2.5 py-1 text-[var(--ink)]">
                    {item.caseStudy}
                  </span>
                </div>

                <h1 className="font-display text-3xl leading-[1.1] font-medium text-[var(--ink)] sm:text-4xl">
                  {item.title}
                </h1>

                <p className="mt-4 text-base leading-relaxed text-[var(--muted)]">
                  {item.summary}
                </p>

                <div className="mt-6 space-y-3 rounded-sm border border-[var(--rule)] bg-[var(--surface)] p-4 text-xs">
                  <div className="flex items-center justify-between gap-3">
                    <span className="flex items-center gap-1.5 text-[var(--muted)]">
                      <Users
                        className="h-3.5 w-3.5 text-[var(--matcha-deep)]"
                        aria-hidden="true"
                      />
                      Kontributor
                    </span>
                    <span className="font-medium text-[var(--ink)]">
                      {formatGroupForSeo(item.group)}
                    </span>
                  </div>

                  <div className="flex items-center justify-between gap-3 border-t border-[var(--rule)] pt-3">
                    <span className="text-[var(--muted)]">Mata kuliah</span>
                    <span className="font-medium text-[var(--ink)]">
                      Green Computing &amp; Sustainable AI
                    </span>
                  </div>
                </div>

                {relatedCaseStudy && (
                  <div className="mt-5 rounded-sm border border-[var(--rule)] bg-[var(--surface-raised)] p-4">
                    <p className="text-xs font-medium text-[var(--matcha-deep)]">
                      Latar belakang studi kasus ({relatedCaseStudy.scale})
                    </p>
                    <p className="mt-1.5 text-sm leading-relaxed text-[var(--muted)]">
                      {relatedCaseStudy.problem}
                    </p>
                  </div>
                )}
              </div>

              <div className="mt-8 flex flex-wrap gap-3 border-t border-[var(--rule)] pt-5">
                <Link
                  href="/#showcase"
                  className="inline-flex items-center gap-2 rounded-sm border border-[var(--matcha-deep)] bg-[var(--matcha-deep)] px-5 py-2.5 text-xs font-medium text-[#FAFBF9] transition-colors hover:bg-[#334C2C]"
                >
                  <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Jelajahi seluruh galeri</span>
                </Link>
              </div>
            </div>
          </article>

          {/* Related Works for Strong Internal Linking */}
          <section
            aria-labelledby="related-heading"
            className="mt-14 border-t border-[var(--rule)] pt-10"
          >
            <h2
              id="related-heading"
              className="font-display text-2xl font-medium text-[var(--ink)]"
            >
              Karya infografis lainnya
            </h2>

            <div className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-3">
              {relatedWorks.map((rel) => (
                <Link
                  key={rel.id}
                  href={`/karya/${rel.id}`}
                  className="group sheet-panel flex flex-col justify-between rounded-sm p-4 transition-colors hover:border-[var(--matcha)]"
                >
                  <div>
                    <span className="text-[11px] font-medium text-[var(--matcha-deep)]">
                      {rel.caseStudy}
                    </span>
                    <h3 className="font-display mt-1.5 text-xl leading-snug font-medium text-[var(--ink)] group-hover:text-[var(--matcha-deep)]">
                      {rel.title}
                    </h3>
                    <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-[var(--muted)]">
                      {rel.summary}
                    </p>
                  </div>

                  <span className="mt-4 inline-flex items-center gap-1 text-xs font-medium text-[var(--matcha-deep)]">
                    <span>Baca ringkasan</span>
                    <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </span>
                </Link>
              ))}
            </div>
          </section>
        </main>
      </div>
    </>
  );
}
