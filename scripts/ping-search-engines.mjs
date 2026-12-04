#!/usr/bin/env node
/**
 * Submits all URLs from the live sitemap.xml to the IndexNow API
 * Usage:
 *   NEXT_PUBLIC_SITE_URL=https://domain.com INDEXNOW_KEY=kunci npm run seo:ping
 */

const rawSiteUrl = (process.env.NEXT_PUBLIC_SITE_URL || "").trim().replace(/\/+$/, "");
const siteUrl = rawSiteUrl
  ? /^https?:\/\//i.test(rawSiteUrl)
    ? rawSiteUrl
    : `https://${rawSiteUrl}`
  : "";
const key = (process.env.INDEXNOW_KEY || "").trim();

if (!siteUrl || siteUrl.includes("localhost") || siteUrl.includes("127.0.0.1")) {
  console.error(
    "Error: Set NEXT_PUBLIC_SITE_URL to your deployed public HTTPS domain first."
  );
  process.exit(1);
}

if (!key) {
  console.error(
    "Error: Set INDEXNOW_KEY (8-128 alphanumeric chars) in your environment."
  );
  process.exit(1);
}

async function main() {
  const sitemapUrl = `${siteUrl}/sitemap.xml`;
  console.log(`Fetching sitemap: ${sitemapUrl}`);

  const sitemapRes = await fetch(sitemapUrl);
  if (!sitemapRes.ok) {
    throw new Error(`Failed to fetch sitemap (${sitemapRes.status})`);
  }

  const xml = await sitemapRes.text();
  const urlList = Array.from(xml.matchAll(/<loc>(.*?)<\/loc>/g)).map(
    (m) => m[1]
  );

  if (urlList.length === 0) {
    throw new Error("No <loc> entries found in sitemap.xml");
  }

  const host = new URL(siteUrl).host;
  const keyLocation = `${siteUrl}/indexnow-key.txt`;

  console.log(`Submitting ${urlList.length} URL(s) to IndexNow for ${host}...`);
  const res = await fetch("https://api.indexnow.org/indexnow", {
    method: "POST",
    headers: { "Content-Type": "application/json; charset=utf-8" },
    body: JSON.stringify({
      host,
      key,
      keyLocation,
      urlList,
    }),
  });

  if (!res.ok) {
    const body = await res.text();
    throw new Error(`IndexNow rejected request (${res.status}): ${body}`);
  }

  console.log(`IndexNow accepted (${res.status}). URLs queued for Bing & partners:`);
  for (const u of urlList) {
    console.log(`  - ${u}`);
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
