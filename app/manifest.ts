import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "GreenInformatics — Galeri Green Computing & Sustainable AI",
    short_name: "GreenInformatics",
    description:
      "Kumpulan infografis solusi terbaik mahasiswa Informatika tentang Green Computing dan Sustainable AI.",
    start_url: "/",
    display: "standalone",
    background_color: "#FAFBF9",
    theme_color: "#FAFBF9",
    lang: "id",
    icons: [
      {
        src: "/icon.svg",
        sizes: "any",
        type: "image/svg+xml",
      },
    ],
  };
}
