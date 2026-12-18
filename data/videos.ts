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
 * Static videos removed - all videos are now uploaded via the hidden upload feature
 * and fetched from Cloudinary API.
 */
export const VIDEOS: Video[] = [];
