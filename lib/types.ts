import type { InfographicItem } from "@/data/infographics";

export interface ResolvedInfographic extends InfographicItem {
  /** Public URL served from /public/infographics/<file> */
  src: string;
  /** Whether the image file actually exists on disk */
  exists: boolean;
  /** Natural image pixel width */
  width: number;
  /** Natural image pixel height */
  height: number;
  /** Width / Height ratio */
  aspectRatio: number;
  /** Orientation helper for adaptive gallery framing */
  orientation: "landscape" | "portrait";
  /** Tiny base64 blur placeholder for next/image */
  blurDataURL: string;
}
