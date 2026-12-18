import { NextRequest, NextResponse } from 'next/server';
import { v2 as cloudinary } from 'cloudinary';

// Prevent caching
export const dynamic = 'force-dynamic';
export const revalidate = 0;

// Simple in-memory rate limiting (shared with sign-upload for consistency)
const rateLimitMap = new Map<string, { count: number; resetTime: number }>();
const RATE_LIMIT_WINDOW = 60 * 1000; // 1 minute
const MAX_ATTEMPTS = 5;

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
  secure: true,
});

function checkRateLimit(ip: string): boolean {
  const now = Date.now();
  const record = rateLimitMap.get(ip);

  if (!record || now > record.resetTime) {
    rateLimitMap.set(ip, { count: 1, resetTime: now + RATE_LIMIT_WINDOW });
    return true;
  }

  if (record.count >= MAX_ATTEMPTS) {
    return false;
  }

  record.count++;
  return true;
}

export async function GET() {
  try {
    const result = await cloudinary.api.resources({
      type: 'upload',
      resource_type: 'video',
      prefix: 'landing-videos/',
      max_results: 50,
      sort_by: [{ created_at: 'desc' }],
      video_metadata: true, // Include duration and other video metadata
      context: true, // Include context metadata (title)
    });

    // Cloudinary returns 'asset_folder' for fixed folder mode, not 'folder'
    // Filter by checking if public_id starts with 'landing-videos/'
    const videos = result.resources
      .filter((resource: any) => resource.public_id.startsWith('landing-videos/'))
      .map((resource: any) => {
        // Use context.title if available, otherwise use display_name or filename
        const title = resource.context?.custom?.title ||
                      resource.display_name ||
                      resource.public_id.split('/').pop();

        // Only include duration if it's available and > 0
        const duration = resource.duration && resource.duration > 0
          ? formatDuration(resource.duration)
          : undefined;

        // Build thumbnail URL using video/upload resource type
        const thumbnail = cloudinary.url(resource.public_id, {
          resource_type: 'video',
          format: 'jpg',
          transformation: [
            { aspect_ratio: '9:16', crop: 'fill' },
            { start_offset: '0s' },
          ],
        });

        return {
          id: resource.public_id,
          title,
          description: '',
          category: 'Upload',
          duration,
          provider: 'file' as const,
          src: resource.secure_url,
          thumbnail,
          createdAt: resource.created_at,
        };
      });

    return NextResponse.json({ videos }, { headers: { 'Cache-Control': 'no-store' } });
  } catch (error) {
    console.error('Fetch videos error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch videos', videos: [] },
      { status: 500 }
    );
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const ip = request.headers.get('x-forwarded-for') ||
               request.headers.get('x-real-ip') ||
               'unknown';

    if (!checkRateLimit(ip)) {
      return NextResponse.json(
        { error: 'Too many attempts. Please try again later.' },
        { status: 429 }
      );
    }

    const body = await request.json();
    const { password, publicId } = body;

    if (!password) {
      return NextResponse.json(
        { error: 'Password is required' },
        { status: 400 }
      );
    }

    if (!publicId) {
      return NextResponse.json(
        { error: 'Public ID is required' },
        { status: 400 }
      );
    }

    // Validate publicId must start with 'landing-videos/'
    if (!publicId.startsWith('landing-videos/')) {
      return NextResponse.json(
        { error: 'Invalid public ID. Only videos in landing-videos folder can be deleted.' },
        { status: 400 }
      );
    }

    // Server-side password check
    if (password !== process.env.UPLOAD_PASSWORD) {
      return NextResponse.json(
        { error: 'Invalid password' },
        { status: 401 }
      );
    }

    // Delete video from Cloudinary
    const result = await cloudinary.uploader.destroy(publicId, {
      resource_type: 'video',
      invalidate: true,
    });

    if (result.result === 'not found') {
      return NextResponse.json(
        { error: 'Video not found' },
        { status: 404 }
      );
    }

    if (result.result !== 'ok') {
      return NextResponse.json(
        { error: 'Failed to delete video' },
        { status: 500 }
      );
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Delete video error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

function formatDuration(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}
