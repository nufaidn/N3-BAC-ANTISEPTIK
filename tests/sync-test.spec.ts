import { test, expect } from '@playwright/test';

test.describe('Sync Test - Pill vs Visible Page', () => {
  test('pill aria-selected must match visible page during touch scroll (iPhone 14)', async ({ page }) => {
    // NOTE: This test verifies STATE CONSISTENCY (aria-selected vs aria-hidden), NOT visual synchronization.
    // Visual detection via opacity/bounding box is too fragile for transformed/rotated pages.
    // For visual verification, see the one-time manual audit in ebook-stage-audit.spec.ts.
    // iPhone 14 viewport
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('http://localhost:3000');
    
    // Scroll to ebook section
    await page.evaluate(() => {
      document.getElementById('edukasi')?.scrollIntoView({ behavior: 'smooth' });
    });
    await page.waitForTimeout(1000);

    const failures: { 
      progress: number; 
      direction: 'forward' | 'backward';
      activePillIndex: number; 
      visiblePageIndex: number;
      activePillText: string;
      visiblePageTag: string;
    }[] = [];

    const targetProgress = [0.05, 0.34, 0.6, 0.86, 1.0];
    const midpoints = [
      (targetProgress[0] + targetProgress[1]) / 2,  // 0.195
      (targetProgress[1] + targetProgress[2]) / 2,  // 0.47
      (targetProgress[2] + targetProgress[3]) / 2,  // 0.73
      (targetProgress[3] + targetProgress[4]) / 2,  // 0.93
    ];

    // Helper to get active pill index
    const getActivePillIndex = async () => {
      const pills = page.locator('.ebook-tab');
      for (let j = 0; j < await pills.count(); j++) {
        const pill = pills.nth(j);
        const ariaSelected = await pill.getAttribute('aria-selected');
        if (ariaSelected === 'true') {
          return j;
        }
      }
      return -1;
    };

    // Helper to get active pill text
    const getActivePillText = async () => {
      const activePill = page.locator('.ebook-tab[aria-selected="true"]');
      return await activePill.textContent() || 'none';
    };

    // Helper to get visible page by aria-hidden (logical state)
    // Cover (page 0) is .ebook-cover div, inner pages (1-4) are .ebook-page articles
    const getVisiblePageByOpacity = async () => {
      // Check cover first (page 0)
      const cover = page.locator('.ebook-cover');
      const coverAriaHidden = await cover.getAttribute('aria-hidden');
      if (coverAriaHidden !== 'true') {
        return 0; // Cover is visible
      }
      
      // Check inner pages (1-4)
      const pages = page.locator('.ebook-page');
      const pageCount = await pages.count();
      
      for (let j = 0; j < pageCount; j++) {
        const pageEl = pages.nth(j);
        const ariaHidden = await pageEl.getAttribute('aria-hidden');
        if (ariaHidden !== 'true') {
          return j + 1; // Map locator index 0-3 to page index 1-4
        }
      }
      return -1;
    };

    // Helper to get visible page tag
    const getVisiblePageTag = async (index: number) => {
      if (index < 0) return 'none';
      if (index === 0) return 'Cover (Sampul)'; // Cover has no tag
      const pages = page.locator('.ebook-page');
      const pageEl = pages.nth(index - 1); // Adjust for 1-indexed inner pages
      const tag = await pageEl.locator('.ebook-page-tag').textContent();
      return tag || 'none';
    };

    // Helper to scroll (simulating scroll gesture)
    const touchScrollTo = async (progress: number) => {
      await page.evaluate((prog) => {
        const section = document.getElementById('edukasi');
        if (!section) return;
        const scrollable = section.offsetHeight - window.innerHeight;
        const sectionTop = section.getBoundingClientRect().top + window.scrollY;
        window.scrollTo({
          top: sectionTop + scrollable * prog,
          behavior: 'auto'
        });
      }, progress);
      
      // Small wait to allow scroll event to fire
      await page.waitForTimeout(10);
    };

    // Test forward scroll (0 to 1) - reduced steps for performance
    for (let i = 0; i <= 10; i++) {
      const progress = i / 10;
      
      await touchScrollTo(progress);
      
      // Wait for smoothing to complete before checking
      await page.waitForTimeout(1000);
      
      const activePillIndex = await getActivePillIndex();
      const visiblePageIndex = await getVisiblePageByOpacity();
      const activePillText = await getActivePillText();
      const visiblePageTag = await getVisiblePageTag(visiblePageIndex);
      
      // Check if active pill matches visible page
      // Pill 0 → Cover (page 0) should be visible
      // Pill 1 → Page 1 should be visible
      // Pill 2 → Page 2 should be visible
      // Pill 3 → Page 3 should be visible
      // Pill 4 → Page 4 should be visible
      
      if (activePillIndex !== visiblePageIndex) {
        failures.push({
          progress,
          direction: 'forward',
          activePillIndex,
          visiblePageIndex,
          activePillText,
          visiblePageTag,
        });
      }
    }

    // Test backward scroll (1 to 0) - reduced steps for performance
    for (let i = 10; i >= 0; i--) {
      const progress = i / 10;
      
      await touchScrollTo(progress);
      
      // Wait for smoothing to complete before checking
      await page.waitForTimeout(1000);
      
      const activePillIndex = await getActivePillIndex();
      const visiblePageIndex = await getVisiblePageByOpacity();
      const activePillText = await getActivePillText();
      const visiblePageTag = await getVisiblePageTag(visiblePageIndex);
      
      if (activePillIndex !== visiblePageIndex) {
        failures.push({
          progress,
          direction: 'backward',
          activePillIndex,
          visiblePageIndex,
          activePillText,
          visiblePageTag,
        });
      }
    }

    if (failures.length > 0) {
      console.log('FAILURES:');
      failures.forEach(f => {
        console.log(`  ${f.direction} progress ${f.progress}: Pill ${f.activePillIndex} ("${f.activePillText}") != Page ${f.visiblePageIndex} ("${f.visiblePageTag}")`);
      });
    }

    expect(failures.length).toBe(0);
  });
});
