# GreenInformatics

> **"Teknologi canggih, sumber daya lebih sedikit."**

Landing page dan galeri web untuk menampilkan karya infografis mahasiswa Informatika pada mata kuliah **Green Computing & Sustainable AI**.

---

## Teknologi Utama

- **Next.js (App Router)** + **TypeScript** + **Tailwind CSS v4**
- **React Three Fiber** + **Three.js** — Tampilan pembuka 3D interaktif (otomatis beralih ke mode ringan 2.5D di ponsel dan dijeda saat tidak terlihat)
- **GSAP + ScrollTrigger + Lenis** — Animasi teks manifesto berbasis scroll dan strip studi kasus
- **Framer Motion** — Galeri coverflow interaktif dan tampilan layar penuh dengan fitur perbesar/geser
- **next/image + sharp** — Optimasi gambar otomatis ke format modern (AVIF/WebP) dan pencegahan pergeseran tata letak

---

## Menjalankan Proyek

```bash
npm install
npm run dev
```

Buka [http://localhost:3000](http://localhost:3000) di browser.

Untuk production build:

```bash
npm run build
npm run start
```

---

## Cara Menambah atau Mengubah Infografis

Seluruh daftar infografis dikelola dari **satu file data**: `data/infographics.ts`.

### Langkah 1 — Letakkan file gambar
Simpan gambar infografis (JPEG / PNG / WebP) ke dalam folder:

```
public/infographics/
```

### Langkah 2 — Tambahkan entri di `data/infographics.ts`
Buka `data/infographics.ts` dan tambahkan entri baru ke array `INFOGRAPHICS`:

```ts
{
  id: "solusi-kelompok-7",
  file: "Solusi-Kelompok-7.jpeg",
  title: "Judul Infografis Anda",
  caseStudy: "AI Energy Crisis",
  role: "Cloud Architect",
  group: "Kelompok 7 (Nama Anggota)",
  summary: "Ringkasan singkat solusi teknologi ramah lingkungan pada infografis ini.",
}
```

Setiap entri baru otomatis muncul di halaman utama, mendapatkan halaman statis khusus `/karya/<id>`, masuk ke `sitemap.xml` (beserta gambarnya), dan tercantum di data terstruktur JSON-LD.

---

## Konfigurasi & Pengindeksan Cepat (Google, Bing, dan Mesin Pencari)

1. Salin `.env.example` menjadi `.env.local` (atau atur di panel hosting seperti Vercel) dan isi:
   - `NEXT_PUBLIC_SITE_URL=https://domain-anda.com` (wajib agar `<link rel="canonical">`, `sitemap.xml`, `robots.txt`, Open Graph, dan JSON-LD memakai domain resmi).
   - `NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION` & `NEXT_PUBLIC_BING_SITE_VERIFICATION` dari Search Console / Bing Webmaster Tools.
   - `INDEXNOW_KEY` (kunci alfanumerik acak 8–128 karakter) untuk pengindeksan instan Bing, Yandex, DuckDuckGo, Naver, dan Seznam.
2. Setelah situs online:
   - Daftarkan domain di **Google Search Console** dan kirim `https://domain-anda.com/sitemap.xml` (mencakup `/` + seluruh `/karya/<id>` + seluruh URL gambar infografis).
   - Daftarkan atau impor langsung dari Google Search Console di **Bing Webmaster Tools** lalu kirim `sitemap.xml`.
   - Jalankan perintah berikut untuk langsung mengirim seluruh URL melalui protokol **IndexNow**:
     ```bash
     npm run seo:ping
     ```
3. Endpoint SEO bawaan yang tersedia otomatis:
   - `/robots.txt`
   - `/sitemap.xml` (termasuk Image Sitemap)
   - `/opengraph-image` & `/twitter-image`
   - `/manifest.webmanifest`
   - `/llms.txt`
   - `/karya/<id>` (halaman statis per infografis dengan `BreadcrumbList` & `ImageObject` JSON-LD)
