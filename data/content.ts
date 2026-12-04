import type { BoardroomRole, CaseStudyName } from "./infographics";

export interface CaseStudyCard {
  numeral: string;
  id: string;
  title: CaseStudyName;
  scale: string;
  problem: string;
  focusTag: string;
}

export const CASE_STUDIES: CaseStudyCard[] = [
  {
    numeral: "01",
    id: "green-software-war-room",
    title: "Green Software Engineering War Room",
    scale: "20.000 pengguna",
    problem:
      "Saat 20.000 orang memakai layanan bersamaan, bagaimana menjaga aplikasi tetap cepat tanpa membebani server dan listrik secara berlebihan?",
    focusTag: "Efisiensi sistem",
  },
  {
    numeral: "02",
    id: "ai-energy-crisis",
    title: "AI Energy Crisis",
    scale: "500.000 pengguna",
    problem:
      "Setengah juta pengguna aktif memicu lonjakan listrik pusat data AI setiap detik — bagaimana menekan pemborosan daya dan emisi karbon?",
    focusTag: "Hemat daya AI",
  },
  {
    numeral: "03",
    id: "smart-city-data-pollution",
    title: "Smart City Data Pollution",
    scale: "Skala kota pintar",
    problem:
      "Jutaan sensor kota menumpuk data yang jarang dipakai kembali di server — bagaimana memilah dan mengurangi simpanan data yang mubazir?",
    focusTag: "Kebersihan data",
  },
  {
    numeral: "04",
    id: "e-waste-emergency",
    title: "E-Waste Emergency",
    scale: "2.000 komputer",
    problem:
      "Dua ribu komputer organisasi mendekati akhir usia pakai — bagaimana memperpanjang manfaatnya lewat perbaikan, pembaruan, dan daur ulang?",
    focusTag: "Daur ulang perangkat",
  },
  {
    numeral: "05",
    id: "sustainable-ai-vs-accuracy",
    title: "Sustainable AI vs Accuracy",
    scale: "Akurasi 99%",
    problem:
      "Mengejar akurasi 99% kerap melipatgandakan listrik yang dipakai — di mana titik seimbang antara ketepatan hasil dan hemat energi?",
    focusTag: "Presisi dan energi",
  },
  {
    numeral: "06",
    id: "ai-model-selection-war",
    title: "AI Model Selection War",
    scale: "Model ringan vs besar",
    problem:
      "Tidak setiap kebutuhan memerlukan AI berukuran raksasa — bagaimana memilih model yang tepat guna, cepat, dan hemat listrik?",
    focusTag: "Pemilihan model",
  },
];

export interface RoleProfile {
  role: BoardroomRole;
  subtitle: string;
  mandate: string;
  keyLever: string;
  iconKey: "cpu" | "landmark" | "leaf" | "sparkles" | "cloud" | "shield";
}

export const BOARDROOM_ROLES: RoleProfile[] = [
  {
    role: "CTO",
    subtitle: "Pimpinan Teknologi",
    mandate:
      "Menjadikan efisiensi energi sebagai standar utama saat merancang layanan digital, bukan tambahan di akhir pekerjaan.",
    keyLever: "Rancangan teknologi hemat energi",
    iconKey: "cpu",
  },
  {
    role: "CFO",
    subtitle: "Pimpinan Keuangan",
    mandate:
      "Menghubungkan penghematan listrik dan kapasitas server langsung dengan pengurangan biaya operasional jangka panjang.",
    keyLever: "Efisiensi biaya dan penggunaan listrik",
    iconKey: "landmark",
  },
  {
    role: "Sustainability Officer",
    subtitle: "Pengelola Keberlanjutan",
    mandate:
      "Menetapkan batas emisi, mengatur siklus daur ulang perangkat, dan menjaga dampak lingkungan tetap terukur secara terbuka.",
    keyLever: "Batas emisi dan ekonomi sirkular",
    iconKey: "leaf",
  },
  {
    role: "AI Engineer",
    subtitle: "Perancang Kecerdasan Buatan",
    mandate:
      "Memilih dan menyederhanakan model AI sesuai skala masalah agar hasil tetap akurat dengan konsumsi listrik yang jauh lebih rendah.",
    keyLever: "Model AI ringan dan tepat guna",
    iconKey: "sparkles",
  },
  {
    role: "Cloud Architect",
    subtitle: "Perancang Infrastruktur Server",
    mandate:
      "Mengatur server agar aktif hanya saat dibutuhkan, memilih pusat data ramah lingkungan, dan mengurangi beban pendinginan.",
    keyLever: "Server adaptif dan pusat data hijau",
    iconKey: "cloud",
  },
  {
    role: "Auditor",
    subtitle: "Pemeriksa & Transparansi",
    mandate:
      "Memeriksa kebenaran klaim hemat energi dengan data pengukuran nyata agar inisiatif ramah lingkungan benar-benar berdampak.",
    keyLever: "Verifikasi data dan keterbukaan laporan",
    iconKey: "shield",
  },
];

export const MANIFESTO_TEXT =
  "Jangan bangga hanya karena mampu membuat teknologi yang canggih. Banggalah ketika mampu membuat teknologi yang canggih dengan sumber daya yang lebih sedikit.";
