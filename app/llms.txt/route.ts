import { getResolvedInfographics } from "@/lib/infographics";
import { CASE_STUDIES } from "@/data/content";
import { formatGroupForSeo, getEncodedInfographicUrl, getSiteUrl } from "@/lib/seo";

export async function GET() {
  const siteUrl = getSiteUrl();
  const infographics = await getResolvedInfographics();

  const lines: string[] = [
    "# GreenInformatics — Galeri Green Computing & Sustainable AI",
    "",
    "> Teknologi canggih, sumber daya lebih sedikit.",
    "",
    "Pameran infografis solusi terbaik mahasiswa Program Studi Informatika untuk mata kuliah Green Computing & Sustainable AI.",
    "",
    `Canonical URL: ${siteUrl}/`,
    `Sitemap: ${siteUrl}/sitemap.xml`,
    "",
    "## Studi Kasus",
    ...CASE_STUDIES.map(
      (cs) => `- ${cs.numeral}. ${cs.title} (${cs.scale}): ${cs.problem}`
    ),
    "",
    "## Daftar Infografis",
    ...infographics.map((item) => {
      const pageUrl = `${siteUrl}/karya/${item.id}`;
      const imageLine = item.exists
        ? ` | Gambar: ${getEncodedInfographicUrl(item.file)}`
        : "";
      return `- [${item.title}](${pageUrl}) — Studi kasus: ${item.caseStudy} | Peran: ${item.role} | Kontributor: ${formatGroupForSeo(item.group)}${imageLine}\n  Ringkasan: ${item.summary}`;
    }),
    "",
  ];

  return new Response(lines.join("\n"), {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=3600, s-maxage=86400",
    },
  });
}
