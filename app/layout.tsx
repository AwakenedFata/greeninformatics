import type { Metadata, Viewport } from "next";
import {
  IBM_Plex_Mono,
  Newsreader,
  Schibsted_Grotesk,
} from "next/font/google";
import { getSiteUrl } from "@/lib/seo";
import "./globals.css";

const newsreader = Newsreader({
  subsets: ["latin"],
  style: ["normal", "italic"],
  axes: ["opsz"],
  variable: "--font-newsreader",
  display: "swap",
});

const schibsted = Schibsted_Grotesk({
  subsets: ["latin"],
  variable: "--font-schibsted",
  display: "swap",
});

const ibmPlexMono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-ibm-mono",
  display: "swap",
});

const siteUrl = getSiteUrl();

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "GreenInformatics — Galeri Green Computing & Sustainable AI",
    template: "%s | GreenInformatics",
  },
  description:
    "Kumpulan infografis solusi terbaik mahasiswa Informatika untuk mata kuliah Green Computing & Sustainable AI: efisiensi energi, AI berkelanjutan, dark data, dan pengelolaan e-waste.",
  applicationName: "GreenInformatics",
  authors: [{ name: "Mahasiswa Informatika" }],
  creator: "Mahasiswa Informatika",
  publisher: "Program Studi Informatika — GreenInformatics",
  category: "Education",
  classification: "Green Computing, Sustainable AI, Informatics",
  keywords: [
    "GreenInformatics",
    "greeninformatics",
    "Green Informatics",
    "Green Computing",
    "Sustainable AI",
    "Green Software Engineering",
    "Informatika",
    "Infografis Mahasiswa",
    "AI Hemat Energi",
    "E-Waste Management",
    "Dark Data",
    "Komputasi Berkelanjutan",
    "Pertanian Presisi AI",
  ],
  alternates: {
    canonical: "/",
    languages: {
      "id-ID": "/",
    },
  },
  robots: {
    index: true,
    follow: true,
    nocache: false,
    googleBot: {
      index: true,
      follow: true,
      noimageindex: false,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  openGraph: {
    title: "GreenInformatics — Teknologi Canggih, Sumber Daya Lebih Sedikit",
    description:
      "Galeri infografis karya mahasiswa Informatika mengenai Green Computing, AI hemat energi, sampah digital, dan pengelolaan limbah elektronik.",
    url: "/",
    siteName: "GreenInformatics",
    type: "website",
    locale: "id_ID",
  },
  twitter: {
    card: "summary_large_image",
    title: "GreenInformatics — Galeri Green Computing & Sustainable AI",
    description:
      "Kumpulan infografis solusi terbaik mahasiswa Informatika — teknologi canggih dengan sumber daya lebih sedikit.",
  },
  verification: {
    google: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION || undefined,
    yandex: process.env.NEXT_PUBLIC_YANDEX_VERIFICATION || undefined,
    other: process.env.NEXT_PUBLIC_BING_SITE_VERIFICATION
      ? { "msvalidate.01": process.env.NEXT_PUBLIC_BING_SITE_VERIFICATION }
      : undefined,
  },
};

export const viewport: Viewport = {
  themeColor: "#FAFBF9",
  colorScheme: "light",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="id"
      className={`${newsreader.variable} ${schibsted.variable} ${ibmPlexMono.variable}`}
      suppressHydrationWarning
    >
      <body className="min-h-screen bg-[var(--bg)] text-[var(--ink)] antialiased selection:bg-[#CFE0C3]/70 selection:text-[var(--ink)]">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[120] focus:rounded-sm focus:border focus:border-[var(--matcha-deep)] focus:bg-[var(--surface-raised)] focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-[var(--ink)]"
        >
          Lewati ke konten utama
        </a>
        {children}
      </body>
    </html>
  );
}
