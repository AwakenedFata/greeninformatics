import { getResolvedInfographics } from "@/lib/infographics";
import { buildHomeJsonLd } from "@/lib/seo";
import { GreenInformaticsPageClient } from "@/components/GreenInformaticsPageClient";

export default async function HomePage() {
  const infographics = await getResolvedInfographics();
  const jsonLd = buildHomeJsonLd(infographics);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <GreenInformaticsPageClient infographics={infographics} />
    </>
  );
}
