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
  cardSize?: "large" | "medium" | "small"; // For masonry layout
}

// TODO: Ganti dengan video asli dan thumbnail yang berbeda
// Placeholder menggunakan warna solid berbeda untuk setiap card
export const VIDEOS: Video[] = [
  {
    id: "video-1",
    title: "BTS: Behind the Scene N3 BAC",
    description: "Intip keseruan di balik layar pembuatan konten N3 BAC!",
    category: "BTS",
    duration: "1:45",
    provider: "file",
    src: "https://res.cloudinary.com/dtsrtikhr/video/upload/v1796628629/konten_1_n3_yxuxuq.mp4",
    thumbnail: "https://placehold.co/400x600/0A5CC4/FFFFFF?text=BTS+N3+BAC",
    cardSize: "medium",
  },
  {
    id: "video-2",
    title: "Momen Seru di Kantor",
    description: "Keseharian tim N3 BAC yang bikin ngakak!",
    category: "Fun Moments",
    duration: "2:15",
    provider: "file",
    src: "https://res.cloudinary.com/dtsrtikhr/video/upload/v1796628629/konten_1_n3_yxuxuq.mp4",
    thumbnail: "https://placehold.co/400x600/48CAE4/FFFFFF?text=Fun+Moments",
    cardSize: "medium",
  },
  {
    id: "video-3",
    title: "Creative Product Content",
    description: "Ide konten kreatif dengan N3 BAC!",
    category: "Creative",
    duration: "1:30",
    provider: "file",
    src: "https://res.cloudinary.com/dtsrtikhr/video/upload/v1796628629/konten_1_n3_yxuxuq.mp4",
    thumbnail: "https://placehold.co/400x600/F05A28/FFFFFF?text=Creative",
    cardSize: "medium",
  },
];
