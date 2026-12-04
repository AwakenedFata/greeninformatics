import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";
import { INFOGRAPHICS, type InfographicItem } from "@/data/infographics";
import type { ResolvedInfographic } from "@/lib/types";

export type { ResolvedInfographic };

const FALLBACK_BLUR_SVG =
  "data:image/svg+xml;base64," +
  Buffer.from(
    `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="10" viewBox="0 0 16 10">
      <rect width="16" height="10" fill="#EFF3EC"/>
    </svg>`
  ).toString("base64");

const INFOGRAPHICS_DIR = path.join(process.cwd(), "public", "infographics");

async function resolveSingleInfographic(
  item: InfographicItem
): Promise<ResolvedInfographic> {
  const absolutePath = path.join(INFOGRAPHICS_DIR, item.file);
  const src = `/infographics/${item.file}`;

  if (!fs.existsSync(absolutePath)) {
    return {
      ...item,
      src,
      exists: false,
      width: 1600,
      height: 1000,
      aspectRatio: 1.6,
      orientation: "landscape",
      blurDataURL: FALLBACK_BLUR_SVG,
    };
  }

  try {
    const image = sharp(absolutePath);
    const meta = await image.metadata();
    const width = meta.width ?? 1600;
    const height = meta.height ?? 1000;
    const aspectRatio = width / height;

    const blurBuffer = await sharp(absolutePath)
      .resize(20, undefined, { fit: "inside" })
      .webp({ quality: 45 })
      .toBuffer();

    const blurDataURL = `data:image/webp;base64,${blurBuffer.toString("base64")}`;

    return {
      ...item,
      src,
      exists: true,
      width,
      height,
      aspectRatio,
      orientation: aspectRatio >= 1 ? "landscape" : "portrait",
      blurDataURL,
    };
  } catch {
    return {
      ...item,
      src,
      exists: true,
      width: 1600,
      height: 1000,
      aspectRatio: 1.6,
      orientation: "landscape",
      blurDataURL: FALLBACK_BLUR_SVG,
    };
  }
}

export async function getResolvedInfographics(): Promise<ResolvedInfographic[]> {
  return Promise.all(INFOGRAPHICS.map(resolveSingleInfographic));
}
