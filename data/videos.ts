export type VideoProvider = "youtube" | "file";

export interface Video {
  id: string;
  title: string;
  description: string;
  category: string;
  duration: string;
  provider: VideoProvider;
  videoId?: string; // For YouTube videos
  src?: string; // For local file (MP4/WebM)
  thumbnail: string;
  createdAt?: string; // For uploaded videos
}

/**
 * Educational and fun content videos for the N3 BAC section
 * 
 * All videos use the same video source (konten_1_n3_yxuxuq.mp4)
 * Thumbnails are extracted from different timestamps of the video using Cloudinary's video preview feature
 */
export const VIDEOS: Video[] = [
  {
    id: "video-1",
    title: "BTS: Behind the Scene N3 BAC",
    description: "Intip keseruan di balik layar pembuatan konten N3 BAC!",
    category: "BTS",
    duration: "1:45",
    provider: "file",
    src: "https://res.cloudinary.com/dtsrtikhr/video/upload/v1796628629/konten_1_n3_yxuxuq.mp4",
    thumbnail: "https://res.cloudinary.com/dtsrtikhr/video/upload/ar_9:16,c_fill/so_0s/konten_1_n3_yxuxuq.jpg",
  },
  {
    id: "video-2",
    title: "Momen Seru di Kantor",
    description: "Keseharian tim N3 BAC yang bikin ngakak!",
    category: "Fun Moments",
    duration: "2:15",
    provider: "file",
    src: "https://res.cloudinary.com/dtsrtikhr/video/upload/v1797392330/Konten_2_ul4tvb.mp4",
    thumbnail: "https://res.cloudinary.com/dtsrtikhr/video/upload/ar_9:16,c_fill/so_0s/Konten_2_ul4tvb.jpg",
  },
  {
    id: "video-3",
    title: "Creative Product Content",
    description: "Ide konten kreatif dengan N3 BAC!",
    category: "Creative",
    duration: "1:30",
    provider: "file",
    src: "https://res.cloudinary.com/dtsrtikhr/video/upload/v1797392325/Konten_3_g9lz24.mp4",
    thumbnail: "https://res.cloudinary.com/dtsrtikhr/video/upload/ar_9:16,c_fill/so_0s/Konten_3_g9lz24.jpg",
  },
];
