import { defineConfig, devices } from '@playwright/test';
import dotenv from 'dotenv';
import path from 'path';

// Load environment variables from .env.local
const envPath = path.resolve(process.cwd(), '.env.local');
dotenv.config({ path: envPath });

// Set TEST_UPLOAD_PASSWORD to UPLOAD_PASSWORD if not set
if (!process.env.TEST_UPLOAD_PASSWORD && process.env.UPLOAD_PASSWORD) {
  process.env.TEST_UPLOAD_PASSWORD = process.env.UPLOAD_PASSWORD;
}

export default defineConfig({
  testDir: './tests',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: 1, // Reduce to 1 to avoid overloading dev server
  reporter: [['html', { open: 'never' }]],
  timeout: 60000, // Increase global timeout
  use: {
    baseURL: 'http://localhost:3000',
    trace: 'on-first-retry',
  },
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
  ],
  // Don't use webServer - user will run dev server manually
});
