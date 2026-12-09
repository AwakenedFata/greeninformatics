export type CaseStudyName =
  | "Green Software Engineering War Room"
  | "AI Energy Crisis"
  | "Smart City Data Pollution"
  | "E-Waste Emergency"
  | "Sustainable AI vs Accuracy"
  | "AI Model Selection War"
  | (string & {});

export type BoardroomRole =
  | "CTO"
  | "CFO"
  | "Sustainability Officer"
  | "AI Engineer"
  | "Cloud Architect"
  | "Auditor"
  | (string & {});

export interface InfographicItem {
  /** Unique slug used for deep links, animations, and React keys */
  id: string;
  /** Exact filename inside /public/infographics/ (e.g. "1.jpeg") */
  file: string;
  /** Display title shown in the showcase, lightbox, and alt text */
  title: string;
  /** Associated course case study */
  caseStudy: CaseStudyName;
  /** Primary boardroom perspective / role */
  role: BoardroomRole;
  /** Student group or author name — replace "TODO" with real team names */
  group: string;
  /** Concise description of the sustainable solution */
  summary: string;
}

/**
 * Single source of truth for all showcase infographics.
 * To add a new infographic:
 * 1. Drop the JPEG/PNG/WebP image inside `/public/infographics/`
 * 2. Append a new entry below with its exact filename.
 * Missing files automatically render an editorial placeholder card.
 */
export const INFOGRAPHICS: InfographicItem[] = [
  {
    id: "waste-sorter-aiot",
    file: "1.jpeg",
    title: "Smart Waste Sorter AIoT",
    caseStudy: "Sustainable AI vs Accuracy",
    role: "AI Engineer",
    group: "TODO",
    summary:
      "Sistem pemilah sampah pintar berbasis Raspberry Pi 5 AI Edge berdaya 10–15 W dengan protokol MQTT & RabbitMQ. Objek berkeyakinan rendah dialihkan ke penyortiran manual agar efisiensi energi tetap terjaga tanpa memaksa komputasi berat.",
  },
  {
    id: "best-solution-ai-engineer",
    file: "2.jpeg",
    title: "Best Solution: AI Engineer — Lightweight AI & Predictive Maintenance",
    caseStudy: "E-Waste Emergency",
    role: "AI Engineer",
    group: "TODO",
    summary:
      "Strategi Lightweight AI dan Predictive Maintenance untuk memantau kesehatan perangkat keras secara dini, memperpanjang siklus pakai armada komputer, serta menekan konsumsi daya GPU.",
  },
  {
    id: "best-solution-sustainability-officer",
    file: "3.jpeg",
    title: "Best Solution: Sustainability Officer",
    caseStudy: "E-Waste Emergency",
    role: "Sustainability Officer",
    group: "TODO",
    summary:
      "Penerapan siklus ekonomi sirkular perangkat TI melalui kerangka terpadu Reuse, Upgrade, Repair, Recycle, dan Replace yang ditopang infrastruktur energi surya.",
  },
  {
    id: "dark-data",
    file: "Dark Data.jpeg",
    title: "Sampah Digital: Dark Data",
    caseStudy: "Smart City Data Pollution",
    role: "Cloud Architect",
    group: "TODO",
    summary:
      "Membedah sampah digital (dark data) — berkas, duplikat, dan log tak terpakai di pusat data yang terus mengonsumsi listrik serta pendinginan server tanpa menghadirkan nilai guna.",
  },
  {
    id: "it-e-waste-management",
    file: "IT E - Waste Management Intan Tristanti.jpg",
    title: "IT E-Waste Management",
    caseStudy: "E-Waste Emergency",
    role: "Sustainability Officer",
    group: "TODO",
    summary:
      "Ekosistem pengelolaan limbah elektronik TI (laptop, ponsel, baterai) melalui dropbox berbasis poin insentif untuk mencegah kebocoran bahan beracun dan menyelamatkan logam mulia.",
  },
  {
    id: "green-ai-strategy",
    file: "Kelompok 4 (Abyan, Cipta, Intan).jpg",
    title: "Best Solution: Green AI Strategy",
    caseStudy: "AI Model Selection War",
    role: "Sustainability Officer",
    group: "TODO",
    summary:
      "Kolaborasi tata kelola dan teknik: Carbon Budgeting, Carbon-Aware Scheduling, audit emisi CodeCarbon, Tiered Inference (Semantic Cache + router SLM/LLM), kuantisasi 4-bit/8-bit, dan auto-scaling scale-to-zero.",
  },
  {
    id: "ai-boros-energi",
    file: "Kelompok 4(Abyan, Cipta, Intan).jpg",
    title: "Ketika Artificial Intelligence Boros Energi",
    caseStudy: "AI Energy Crisis",
    role: "CTO",
    group: "TODO",
    summary:
      "Kontras antara klaster GPU yang panas dan boros daya akibat inferensi masif melawan arsitektur routing hijau yang menidurkan node server secara adaptif saat beban menurun.",
  },
  {
    id: "case-study-1",
    file: "Case Study 1.png",
    title: "Green Campus",
    caseStudy: "AI Energy Crisis",
    role: "Sustainability Officer",
    group: "Kelompok 1 Zainal Fata Abdillah - Trinita Adelia",
    summary: "-",
  },
  {
    id: "pertanian-presisi",
    file: "Pertanian Presisi.jpeg",
    title: "Pertanian Presisi: AI untuk Panen Kopi Berkelanjutan",
    caseStudy: "Green Software Engineering War Room",
    role: "AI Engineer",
    group: "TODO",
    summary:
      "Model LightGBM yang ringan dipadukan dengan RabbitMQ, React, dan FastAPI untuk merekomendasikan dosis pupuk tepat guna — mencegah over-fertilization, menjaga air bersih, dan menurunkan emisi.",
  },
  {
    id: "terragrow",
    file: "TerraGrow.jpeg",
    title: "TerraGrow",
    caseStudy: "Green Software Engineering War Room",
    role: "Auditor",
    group: "TODO",
    summary:
      "Konsep aplikasi agritek berkelanjutan yang menghubungkan pemantauan pertumbuhan tanaman cerdas, optimasi penggunaan air, dan evaluasi dampak emisi CO₂.",
  },
];
