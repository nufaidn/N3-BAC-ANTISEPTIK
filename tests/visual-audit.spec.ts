import { test, expect } from '@playwright/test';

test.describe('Visual Audit - Screenshots', () => {
  const viewports = [
    { name: 'mobile-small', width: 375, height: 667 },
    { name: 'mobile-iphone', width: 390, height: 844 },
    { name: 'tablet', width: 768, height: 1024 },
    { name: 'desktop', width: 1280, height: 800 },
    { name: 'desktop-large', width: 1920, height: 1080 },
  ];

  const sections = [
    'hero',
    'mengenal-phmb',
    'keunggulan',
    'indikasi',
    'edukasi',
    'video',
    'testimoni',
    'contact',
  ];

  viewports.forEach((viewport) => {
    test.describe(`Viewport ${viewport.name}`, () => {
      test.beforeEach(async ({ page }) => {
        await page.setViewportSize({ width: viewport.width, height: viewport.height });
      });

      sections.forEach((section) => {
        test(`screenshot section ${section}`, async ({ page }) => {
          await page.goto('http://localhost:3000');
          
          // Scroll to section
          await page.evaluate((sectionId) => {
            const element = document.getElementById(sectionId);
            if (element) {
              element.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }
          }, section);
          
          await page.waitForTimeout(500);
          
          // Take screenshot
          await page.screenshot({
            path: `test-results/visual-audit/${viewport.name}-${section}.png`,
            fullPage: false,
          });
        });
      });
    });
  });
});
