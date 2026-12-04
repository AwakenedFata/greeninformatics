import fs from "node:fs";
import path from "node:path";
import type { MetadataRoute } from "next";
import { getResolvedInfographics } from "@/lib/infographics";
import { getEncodedInfographicUrl, getSiteUrl } from "@/lib/seo";

function getFileLastModified(file: string): Date {
  try {
    const stat = fs.statSync(
      path.join(process.cwd(), "public", "infographics", file)
    );
    return stat.mtime;
  } catch {
    return new Date();
  }
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const siteUrl = getSiteUrl();
  const infographics = await getResolvedInfographics();

  const existingImages = infographics
    .filter((item) => item.exists)
    .map((item) => getEncodedInfographicUrl(item.file));

  const latestMod = infographics.reduce<Date>((acc, item) => {
    const mtime = getFileLastModified(item.file);
    return mtime > acc ? mtime : acc;
  }, new Date("2026-12-01T00:00:00.000Z"));

  const itemEntries: MetadataRoute.Sitemap = infographics.map((item) => ({
    url: `${siteUrl}/karya/${item.id}`,
    lastModified: getFileLastModified(item.file),
    changeFrequency: "monthly",
    priority: 0.85,
    ...(item.exists
      ? { images: [getEncodedInfographicUrl(item.file)] }
      : {}),
  }));

  return [
    {
      url: `${siteUrl}/`,
      lastModified: latestMod,
      changeFrequency: "weekly",
      priority: 1.0,
      ...(existingImages.length > 0 ? { images: existingImages } : {}),
    },
    ...itemEntries,
  ];
}
