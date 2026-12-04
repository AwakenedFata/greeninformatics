import type { ResolvedInfographic } from "@/lib/types";
import { CASE_STUDIES } from "@/data/content";

const DEFAULT_PRODUCTION_URL = "https://greeninformatics.vercel.app";

export function getSiteUrl(): string {
  const raw =
    process.env.NEXT_PUBLIC_SITE_URL?.trim() ||
    (process.env.VERCEL_PROJECT_PRODUCTION_URL
      ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
      : undefined) ||
    (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : undefined) ||
    DEFAULT_PRODUCTION_URL;

  const withProtocol = /^https?:\/\//i.test(raw) ? raw : `https://${raw}`;
  return withProtocol.replace(/\/+$/, "");
}

export function getAbsoluteUrl(pathname = "/"): string {
  const base = getSiteUrl();
  const normalized = pathname.startsWith("/") ? pathname : `/${pathname}`;
  return normalized === "/" ? `${base}/` : `${base}${normalized}`;
}

export function getEncodedInfographicUrl(file: string): string {
  const base = getSiteUrl();
  return `${base}/infographics/${encodeURIComponent(file)}`;
}

export function formatGroupForSeo(group: string): string {
  return !group || group.trim().toUpperCase() === "TODO"
    ? "Mahasiswa Informatika"
    : group;
}

export function buildHomeJsonLd(infographics: ResolvedInfographic[]) {
  const baseUrl = getSiteUrl();
  const siteId = `${baseUrl}/#website`;
  const orgId = `${baseUrl}/#organization`;
  const courseId = `${baseUrl}/#course`;

  const infographicItems = infographics.map((item, index) => {
    const pageUrl = `${baseUrl}/karya/${item.id}`;
    const imageUrl = item.exists ? getEncodedInfographicUrl(item.file) : undefined;
    const creatorName = formatGroupForSeo(item.group);

    return {
      "@type": "ListItem",
      position: index + 1,
      url: pageUrl,
      item: {
        "@type": "CreativeWork",
        "@id": `${pageUrl}#work`,
        name: item.title,
        headline: item.title,
        description: item.summary,
        inLanguage: "id-ID",
        url: pageUrl,
        about: [item.caseStudy, item.role, "Green Computing", "Sustainable AI"],
        creator: {
          "@type": "Organization",
          name: creatorName,
        },
        ...(imageUrl
          ? {
              image: {
                "@type": "ImageObject",
                url: imageUrl,
                contentUrl: imageUrl,
                width: item.width,
                height: item.height,
                caption: `${item.title} — ${item.caseStudy} (${item.role})`,
              },
            }
          : {}),
      },
    };
  });

  const caseStudyItems = CASE_STUDIES.map((cs, index) => ({
    "@type": "ListItem",
    position: index + 1,
    name: cs.title,
    description: cs.problem,
  }));

  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "EducationalOrganization",
        "@id": orgId,
        name: "Program Studi Informatika — GreenInformatics",
        url: baseUrl,
      },
      {
        "@type": "WebSite",
        "@id": siteId,
        name: "GreenInformatics",
        alternateName: [
          "greeninformatics",
          "Green Informatics",
          "GreenInformatics — Green Computing & Sustainable AI",
        ],
        description:
          "Kumpulan infografis solusi terbaik mahasiswa Informatika tentang Green Computing dan Sustainable AI. Teknologi canggih, sumber daya lebih sedikit.",
        url: baseUrl,
        inLanguage: "id-ID",
        publisher: { "@id": orgId },
      },
      {
        "@type": "Course",
        "@id": courseId,
        name: "Green Computing & Sustainable AI",
        description:
          "Mata kuliah Informatika yang membahas rekayasa perangkat lunak ramah lingkungan, efisiensi energi kecerdasan buatan, pengurangan limbah elektronik, dan tata kelola komputasi berkelanjutan.",
        provider: { "@id": orgId },
        inLanguage: "id-ID",
      },
      {
        "@type": "CollectionPage",
        "@id": `${baseUrl}/#collection`,
        url: baseUrl,
        name: "GreenInformatics — Galeri Green Computing & Sustainable AI",
        description:
          "Pameran infografis karya mahasiswa Informatika mengenai efisiensi energi, kecerdasan buatan berkelanjutan, pengurangan limbah digital, dan daur ulang perangkat keras.",
        isPartOf: { "@id": siteId },
        about: { "@id": courseId },
        inLanguage: "id-ID",
        mainEntity: {
          "@type": "ItemList",
          name: "Galeri Infografis Mahasiswa Informatika",
          numberOfItems: infographics.length,
          itemListElement: infographicItems,
        },
      },
      {
        "@type": "ItemList",
        "@id": `${baseUrl}/#case-studies`,
        name: "Enam Studi Kasus Green Computing & Sustainable AI",
        numberOfItems: CASE_STUDIES.length,
        itemListElement: caseStudyItems,
      },
    ],
  };
}

export function buildInfographicJsonLd(item: ResolvedInfographic) {
  const baseUrl = getSiteUrl();
  const pageUrl = `${baseUrl}/karya/${item.id}`;
  const imageUrl = item.exists ? getEncodedInfographicUrl(item.file) : undefined;
  const creatorName = formatGroupForSeo(item.group);

  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          {
            "@type": "ListItem",
            position: 1,
            name: "Beranda",
            item: baseUrl,
          },
          {
            "@type": "ListItem",
            position: 2,
            name: "Galeri",
            item: `${baseUrl}/#showcase`,
          },
          {
            "@type": "ListItem",
            position: 3,
            name: item.title,
            item: pageUrl,
          },
        ],
      },
      {
        "@type": "CreativeWork",
        "@id": `${pageUrl}#work`,
        name: item.title,
        headline: item.title,
        description: item.summary,
        inLanguage: "id-ID",
        url: pageUrl,
        isPartOf: { "@id": `${baseUrl}/#collection` },
        about: [
          item.caseStudy,
          item.role,
          "Green Computing",
          "Sustainable AI",
        ],
        learningResourceType: "Infografis",
        creator: {
          "@type": "Organization",
          name: creatorName,
        },
        ...(imageUrl
          ? {
              image: {
                "@type": "ImageObject",
                url: imageUrl,
                contentUrl: imageUrl,
                width: item.width,
                height: item.height,
                caption: `${item.title} — ${item.caseStudy} (${item.role})`,
              },
            }
          : {}),
      },
    ],
  };
}
