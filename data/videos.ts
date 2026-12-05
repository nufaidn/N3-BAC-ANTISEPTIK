export type VideoProvider = "youtube" | "file";

export interface Video {
  id: string;
  title: string;
  description: string;
  category: string;
  duration: string;
  provider: VideoProvider;
  videoId?: string; // For YouTube
  src?: string; // For file (MP4/WebM)
  thumbnail: string;
  featured?: boolean;
}

// TODO: Ganti dengan video asli
// Placeholder thumbnails menggunakan gradasi biru dengan ikon play
export const VIDEOS: Video[] = [
  {
    id: "video-1",
    title: "Cara Menggunakan N3 BAC Spray",
    description: "Panduan langkah demi langkah penggunaan antiseptik pembersih luka dengan benar.",
    category: "Cara Pakai",
    duration: "2:30",
    provider: "youtube",
    videoId: "dQw4w9WgXcQ", // TODO: Ganti dengan video ID YouTube asli
    thumbnail: "https://img.youtube.com/vi/dQw4w9WgXcQ/maxresdefault.jpg",
    featured: true,
  },
  {
    id: "video-2",
    title: "Mengenal PHMB dalam 1 Menit",
    description: "Penjelasan singkat tentang Polyhexamethylene Biguanide dan fungsinya sebagai antimikroba.",
    category: "Mengenal PHMB",
    duration: "1:15",
    provider: "youtube",
    videoId: "dQw4w9WgXcQ", // TODO: Ganti dengan video ID YouTube asli
    thumbnail: "https://img.youtube.com/vi/dQw4w9WgXcQ/maxresdefault.jpg",
  },
  {
    id: "video-3",
    title: "Tips Merawat Luka Ringan",
    description: "Tips praktis untuk menjaga kebersihan luka ringan sehari-hari.",
    category: "Tips",
    duration: "3:00",
    provider: "youtube",
    videoId: "dQw4w9WgXcQ", // TODO: Ganti dengan video ID YouTube asli
    thumbnail: "https://img.youtube.com/vi/dQw4w9WgXcQ/maxresdefault.jpg",
  },
  {
    id: "video-4",
    title: "Kapan Waktu yang Tepat Menggunakan Antiseptik",
    description: "Memahami situasi yang tepat untuk menggunakan antiseptik pembersih luka.",
    category: "Tips",
    duration: "2:45",
    provider: "youtube",
    videoId: "dQw4w9WgXcQ", // TODO: Ganti dengan video ID YouTube asli
    thumbnail: "https://img.youtube.com/vi/dQw4w9WgXcQ/maxresdefault.jpg",
  },
];
