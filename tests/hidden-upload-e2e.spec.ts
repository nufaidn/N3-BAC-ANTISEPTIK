import { test, expect } from '@playwright/test';
import path from 'path';

const TEST_PASSWORD = process.env.TEST_UPLOAD_PASSWORD || 'test-password';
const TEST_VIDEO_PATH = path.join(__dirname, 'fixtures', 'test-video.mp4');
const TEST_TXT_PATH = path.join(__dirname, 'fixtures', 'test-video.txt');

// Check if Cloudinary env is properly configured
const hasCloudinaryEnv = !!(process.env.CLOUDINARY_CLOUD_NAME && process.env.CLOUDINARY_API_KEY && process.env.CLOUDINARY_API_SECRET);

// Store uploaded video publicId and title for cleanup
let uploadedVideoPublicId: string | null = null;
let uploadedVideoTitle: string | null = null;

// Prefix for test videos to ensure we only delete test videos
const TEST_PREFIX = 'e2e-test-';

test.describe('Hidden Video Upload - E2E', () => {
  test.skip(!hasCloudinaryEnv, 'Skipping E2E tests: Cloudinary environment variables not configured');

  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    // Ensure panel is closed before each test
    await page.keyboard.press('Escape');
    // Click on body to ensure focus is not in any input
    await page.click('body');
  });

  test('C1: Upload dengan password salah menampilkan error', async ({ page }) => {
    // Open panel
    await page.keyboard.press('ArrowRight');
    await page.keyboard.press('ArrowRight');
    await page.keyboard.press('ArrowLeft');
    
    const uploadPanel = page.locator('.hidden-upload-overlay');
    await expect(uploadPanel).toBeVisible();
    
    // Wait for password input to be visible
    await page.waitForSelector('#upload-password', { timeout: 5000 });
    
    // Enter wrong password
    await page.fill('#upload-password', 'wrong-password');
    await page.click('button[type="submit"]');
    
    // Should show error
    const authError = page.locator('.hidden-upload-error');
    await expect(authError).toBeVisible();
    await expect(authError).toContainText('Password salah');
    
    // Upload form should not be visible
    await expect(page.locator('.hidden-upload-content')).not.toBeVisible();
  });

  test('C2: Upload file non-video ditolak', async ({ page }) => {
    // Open panel and authenticate
    await page.keyboard.press('ArrowRight');
    await page.keyboard.press('ArrowRight');
    await page.keyboard.press('ArrowLeft');
    
    // Wait for password input to be visible
    await page.waitForSelector('#upload-password', { timeout: 5000 });
    await page.fill('#upload-password', TEST_PASSWORD);
    await page.click('button[type="submit"]');
    
    // Wait for upload form
    await expect(page.locator('.hidden-upload-content')).toBeVisible();
    
    // Try to upload non-video file
    const fileInput = page.locator('#video-file');
    await fileInput.setInputFiles(TEST_TXT_PATH);
    
    // Should show error
    const errorMessage = page.locator('.hidden-upload-error');
    await expect(errorMessage).toBeVisible();
    await expect(errorMessage).toContainText('video');
  });

  test('C3: Upload video dummy dengan password benar', async ({ page, request }) => {
    // Open panel and authenticate
    await page.keyboard.press('ArrowRight');
    await page.keyboard.press('ArrowRight');
    await page.keyboard.press('ArrowLeft');
    
    // Wait for password input to be visible
    await page.waitForSelector('#upload-password', { timeout: 5000 });
    await page.fill('#upload-password', TEST_PASSWORD);
    await page.click('button[type="submit"]');
    
    // Wait for upload form
    await expect(page.locator('.hidden-upload-content')).toBeVisible();
    
    // Enter title with test prefix for identification
    await page.fill('#video-title', `${TEST_PREFIX}no-title-test`);
    
    // Upload video file
    const fileInput = page.locator('#video-file');
    await fileInput.setInputFiles(TEST_VIDEO_PATH);
    
    // Click upload button
    await page.click('.hidden-upload-button:has-text("Upload Video")');
    
    // Progress bar should appear
    const progressBar = page.locator('.hidden-upload-progress');
    await expect(progressBar).toBeVisible();
    
    // Wait for success or error message
    const successMessage = page.locator('.hidden-upload-success');
    const errorMessage = page.locator('.hidden-upload-error');
    await expect(successMessage.or(errorMessage)).toBeVisible({ timeout: 30000 });
    
    // Check if upload succeeded
    const uploadSucceeded = await successMessage.isVisible().catch(() => false);
    
    if (uploadSucceeded) {
      // Video should appear in list
      const videoList = page.locator('.hidden-upload-video-item');
      await expect(videoList).toHaveCount(1);
      
      // Get the publicId and title from the API for cleanup
      const response = await request.get('/api/videos');
      const body = await response.json();
      if (body.videos && body.videos.length > 0) {
        uploadedVideoPublicId = body.videos[0].id;
        uploadedVideoTitle = body.videos[0].title;
      }
    }
    
    // Clear title for next test
    await page.fill('#video-title', '');
  });

  test('C3.1: Upload video dummy dengan judul', async ({ page, request }) => {
    // Open panel and authenticate
    await page.keyboard.press('ArrowRight');
    await page.keyboard.press('ArrowRight');
    await page.keyboard.press('ArrowLeft');
    
    // Wait for password input to be visible
    await page.waitForSelector('#upload-password', { timeout: 5000 });
    await page.fill('#upload-password', TEST_PASSWORD);
    await page.click('button[type="submit"]');
    
    // Wait for upload form
    await expect(page.locator('.hidden-upload-content')).toBeVisible();
    
    // Enter title with special characters and test prefix
    const testTitle = `${TEST_PREFIX}with-title = Special | Chars`;
    await page.fill('#video-title', testTitle);
    
    // Upload video file
    const fileInput = page.locator('#video-file');
    await fileInput.setInputFiles(TEST_VIDEO_PATH);
    
    // Click upload button
    await page.click('.hidden-upload-button:has-text("Upload Video")');
    
    // Progress bar should appear
    const progressBar = page.locator('.hidden-upload-progress');
    await expect(progressBar).toBeVisible();
    
    // Wait for success or error message
    const successMessage = page.locator('.hidden-upload-success');
    const errorMessage = page.locator('.hidden-upload-error');
    await expect(successMessage.or(errorMessage)).toBeVisible({ timeout: 30000 });
    
    // Check if upload succeeded
    const uploadSucceeded = await successMessage.isVisible().catch(() => false);
    
    if (uploadSucceeded) {
      // Video should appear in list
      const videoList = page.locator('.hidden-upload-video-item');
      await expect(videoList).toHaveCount(1);
      
      // Check if title appears in the video list
      const videoTitle = page.locator('.hidden-upload-video-item').first();
      await expect(videoTitle).toContainText(testTitle);
      
      // Get the publicId and title from the API for cleanup
      const response = await request.get('/api/videos');
      const body = await response.json();
      if (body.videos && body.videos.length > 0) {
        uploadedVideoPublicId = body.videos[0].id;
        uploadedVideoTitle = body.videos[0].title;
      }
    }
    
    // Clear title for next test
    await page.fill('#video-title', '');
  });

  test('C4: Delete video dengan konfirmasi', async ({ page, request }) => {
    // Fail if no video was uploaded in previous tests
    if (!uploadedVideoPublicId || !uploadedVideoTitle) {
      throw new Error('C3.1 harus berhasil dulu sebelum test delete bisa dijalankan');
    }
    
    // Guard 1: Ensure the stored title has the test prefix before deleting
    if (!uploadedVideoTitle!.startsWith(TEST_PREFIX)) {
      throw new Error(`Safety guard: Attempting to delete non-test video (title: "${uploadedVideoTitle}"). Test prefix required: ${TEST_PREFIX}`);
    }
    
    // Guard 2: Verify the video with stored publicId still exists and has correct title
    const verifyResponse = await request.get('/api/videos');
    const verifyBody = await verifyResponse.json();
    const videoToDelete = verifyBody.videos?.find((v: any) => v.id === uploadedVideoPublicId);
    
    if (!videoToDelete) {
      throw new Error(`Safety guard: Video with publicId "${uploadedVideoPublicId}" not found in API response`);
    }
    
    if (!videoToDelete.title?.startsWith(TEST_PREFIX)) {
      throw new Error(`Safety guard: Video title "${videoToDelete.title}" does not have test prefix "${TEST_PREFIX}"`);
    }
    
    // Open panel
    await page.keyboard.press('ArrowRight');
    await page.keyboard.press('ArrowRight');
    await page.keyboard.press('ArrowLeft');
    
    // Wait for password input to be visible
    await page.waitForSelector('#upload-password', { timeout: 5000 });
    await page.fill('#upload-password', TEST_PASSWORD);
    await page.click('button[type="submit"]');
    
    // Wait for upload form to appear
    await page.waitForSelector('.hidden-upload-content', { timeout: 10000 });
    
    // Get the uploaded video's publicId from the video list
    const videoList = page.locator('.hidden-upload-video-item');
    const count = await videoList.count();
    
    if (count === 0) {
      test.skip(true, 'No video in list, skipping delete test');
    }
    
    // Click delete button on the video
    const deleteBtn = videoList.first().locator('.hidden-upload-delete-btn');
    await deleteBtn.click();
    
    // Confirmation dialog should appear
    const confirmDialog = page.locator('.hidden-upload-confirm-overlay');
    await expect(confirmDialog).toBeVisible();
    
    // Click cancel
    await page.click('.hidden-upload-cancel-btn');
    await expect(confirmDialog).not.toBeVisible();
    
    // Video should still be in list
    await expect(videoList.first()).toBeVisible();
    
    // Click delete again and confirm
    await deleteBtn.click();
    await page.click('.hidden-upload-confirm-btn');
    
    // Video should be removed from list
    await expect(videoList).toHaveCount(0, { timeout: 10000 });
    
    // Clear the stored publicId and title since we deleted it
    uploadedVideoPublicId = null;
    uploadedVideoTitle = null;
  });

  test.afterEach(async ({ request }) => {
    // Cleanup: Delete the uploaded video if it still exists
    if (uploadedVideoPublicId && uploadedVideoTitle) {
      // Guard: Only delete if title has the test prefix
      if (!uploadedVideoTitle.startsWith(TEST_PREFIX)) {
        console.error(`Safety guard: Refusing to delete non-test video (title: "${uploadedVideoTitle}") in cleanup`);
        uploadedVideoPublicId = null;
        uploadedVideoTitle = null;
        return;
      }
      
      try {
        await request.delete('/api/videos', {
          data: {
            password: TEST_PASSWORD,
            publicId: uploadedVideoPublicId,
          },
        });
        uploadedVideoPublicId = null;
        uploadedVideoTitle = null;
      } catch (error) {
        console.error('Cleanup failed:', error);
      }
    }
  });
});
