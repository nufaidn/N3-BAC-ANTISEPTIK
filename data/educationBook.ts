import {
  AlertTriangle,
  Clock,
  Droplets,
  Pill,
  ShieldCheck,
  Skull,
  Sparkles,
  Target,
  Check,
  LucideIcon,
} from "lucide-react";

export interface ContentBlock {
  type: "checks" | "cards";
  items: Array<string | { icon: LucideIcon; title: string; desc: string; id?: string }>;
}

export interface PageContent {
  tag: string;
  title: string;
  lead: string;
  blocks: ContentBlock[];
}

export interface Chapter {
  id: number;
  chapterTitle: string;
  pages: PageContent[];
}

export const EDUCATION_CHAPTERS: Chapter[] = [
  {
    id: 1,
    chapterTitle: "Mengenal PHMB",
    pages: [
      {
        tag: "HALAMAN 1 · SOLUSI N3 BAC",
        title: "Mengenal PHMB",
        lead: "N3 BAC berbasis PHMB (Polyhexamethylene Biguanide), antimikroba spektrum luas yang membantu membersihkan area luka dan menjaga kebersihannya selama proses pemulihan.",
        blocks: [
          {
            type: "checks",
            items: [
              "Antimikroba spektrum luas dengan aktivitas terhadap mikroorganisme tertentu, termasuk bakteri dan beberapa jenis jamur.",
              "Mengandung surfaktan yang menghasilkan busa untuk membantu mengangkat kotoran dan mikroorganisme dari area luka, lalu dibilas.",
              "Membantu menjaga kebersihan luka untuk mendukung proses pemulihan.",
            ],
          },
        ],
      },
    ],
  },
  {
    id: 2,
    chapterTitle: "Mengapa PHMB",
    pages: [
      {
        tag: "HALAMAN 2 · KEUNGGULAN",
        title: "Mengapa PHMB?",
        lead: "PHMB (Polyhexamethylene Biguanide) adalah antimikroba spektrum luas yang membantu membersihkan area luka dan menjaga kebersihannya selama proses pemulihan.",
        blocks: [
          {
            type: "cards",
            items: [
              {
                id: "A",
                icon: Target,
                title: "Antimikroba Spektrum Luas",
                desc: "PHMB memiliki aktivitas terhadap berbagai mikroorganisme tertentu, termasuk bakteri dan beberapa jenis jamur.",
              },
              {
                id: "B",
                icon: Sparkles,
                title: "Lembut pada Jaringan",
                desc: "Dirancang untuk membersihkan luka tanpa mengganggu jaringan kulit secara berlebihan.",
              },
              {
                id: "C",
                icon: ShieldCheck,
                title: "Menjaga Kebersihan Luka",
                desc: "Membantu menjaga kebersihan luka untuk mendukung proses pemulihan.",
              },
              {
                id: "D",
                icon: Droplets,
                title: "Surfaktan dan Busa Pengangkat Kotoran",
                desc: "Menghasilkan busa yang membantu mengangkat kotoran dan mikroorganisme dari area luka, kemudian dibilas.",
              },
            ],
          },
        ],
      },
    ],
  },
  {
    id: 3,
    chapterTitle: "Tantangan dalam Perawatan Luka",
    pages: [
      {
        tag: "HALAMAN 3 · MASALAH UMUM",
        title: "Tantangan Dalam Perawatan Luka",
        lead: "Perawatan luka yang tepat penting untuk menjaga kebersihan dan mendukung proses pemulihan — berikut hal yang perlu diperhatikan.",
        blocks: [
          {
            type: "cards",
            items: [
              {
                id: "1",
                icon: Skull,
                title: "Risiko Infeksi Luka Kronis Tinggi",
                desc: "Luka yang tidak membaik dalam waktu lama lebih mudah terinfeksi karena terbuka dan terpapar mikroorganisme secara terus-menerus.",
              },
              {
                id: "2",
                icon: AlertTriangle,
                title: "Beberapa Antiseptik Dapat Menimbulkan Ketidaknyamanan",
                desc: "Beberapa antiseptik dapat menimbulkan ketidaknyamanan pada jaringan sehat dan memerlukan penggunaan yang hati-hati.",
              },
              {
                id: "3",
                icon: Clock,
                title: "Proses Pemulihan Luka Memerlukan Waktu",
                desc: "Faktor seperti sirkulasi darah, kondisi luka, atau penyakit penyerta (misalnya diabetes) bisa mempengaruhi proses pemulihan luka.",
              },
              {
                id: "4",
                icon: Pill,
                title: "Pemilihan Produk Perawatan Luka",
                desc: "Memilih produk perawatan luka yang sesuai dengan kebutuhan dan kondisi luka penting untuk mendukung proses pemulihan yang optimal.",
              },
            ],
          },
        ],
      },
    ],
  },
  {
    id: 4,
    chapterTitle: "Cara Pakai",
    pages: [
      {
        tag: "HALAMAN 4 · CARA PAKAI",
        title: "Cara Pakai N3 BAC",
        lead: "Ikuti tiga langkah sederhana berikut. Gunakan sesuai kebutuhan dan kondisi luka.",
        blocks: [
          {
            type: "cards",
            items: [
              {
                id: "step-1",
                icon: Droplets,
                title: "Bersihkan Area Luka",
                desc: "Bersihkan area sekitar luka dari kotoran sebelum perawatan. Pastikan tangan dan alat yang digunakan dalam kondisi bersih.",
              },
              {
                id: "step-2",
                icon: Droplets,
                title: "Semprotkan N3 BAC",
                desc: "Semprotkan secukupnya pada permukaan luka dari jarak yang sesuai. Biarkan bekerja untuk membantu membersihkan area luka.",
              },
              {
                id: "step-3",
                icon: Check,
                title: "Tutup Bila Perlu",
                desc: "Biarkan sejenak, lalu tutup dengan kasa steril sesuai kebutuhan. Ganti perban secara teratur untuk menjaga kebersihan.",
              },
              {
                id: "note-1",
                icon: Check,
                title: "Gunakan Secara Teratur",
                desc: "Gunakan N3 BAC secara teratur sesuai kebutuhan perawatan luka untuk mendukung proses pemulihan yang optimal.",
              },
            ],
          },
        ],
      },
    ],
  },
];

// Untuk referensi mobile/carousel: tab navigation
export const BOOK_TABS = [
  { label: "Sampul", targetProgress: 0.05 },
  { label: "1. Mengenal PHMB", targetProgress: 0.34 },
  { label: "2. Mengapa PHMB", targetProgress: 0.6 },
  { label: "3. Tantangan", targetProgress: 0.86 },
  { label: "4. Cara Pakai", targetProgress: 1.0 },
];

// Cover text dan metadata
export const COVER_DATA = {
  badge: "E-BOOK EDUKASI",
  title: "Edukasi Tentang PHMB",
  description: "Panduan ringkas mengenal PHMB, keunggulannya, dan tantangan dalam perawatan luka.",
  brand: "N3 BAC · PHMB 0,1%",
};

// Product images path (dari public/img)
export const PRODUCT_IMAGES = {
  n3bac_100ml: "/img/product-100ml.png",
  n3bac_main: "/img/product1.png",
};
