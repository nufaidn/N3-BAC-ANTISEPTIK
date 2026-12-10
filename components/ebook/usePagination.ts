"use client";

import { useEffect, useRef, useState } from "react";
import { ContentBlock, PageContent, EDUCATION_CHAPTERS } from "@/data/educationBook";

export interface AtomicBlock {
  itemId: string; // unique key: `${pageTag}-${blockIdx}-${itemIdx}`
  itemTitle: string; // title of item (for logging)
  height: number; // measured height of this single item
  chapterNum: number;
  chapterTitle: string;
  pageTag: string;
}

export interface Spread {
  pageNum: number;
  chapterNum: number;
  chapterTitle: string;
  pageTag: string;
  leftBlocks: AtomicBlock[];
  rightBlocks: AtomicBlock[];
  showProductImage: boolean;
  rightPageHeightUsed: number;
  rightPageHeightRemaining: number;
}

// Page dimension constants (from BookPageContent.module.css)
const PAGE_HEIGHT = 640;
const PAGE_PADDING = 40;
const PAGE_CONTENT_WIDTH = 480 - PAGE_PADDING * 2;

// Heights measured from rendered DOM elements
let HEADER_HEIGHT = 120;
let FOOTER_HEIGHT = 20;
let USABLE_HEIGHT = PAGE_HEIGHT - PAGE_PADDING - PAGE_PADDING - HEADER_HEIGHT - FOOTER_HEIGHT;

const PRODUCT_IMAGE_MIN_HEIGHT = 180;
const PRODUCT_MARGIN = 40;

export function usePagination(pages: PageContent[]) {
  const [spreads, setSpreads] = useState<Spread[]>([]);
  const atomicHeightsRef = useRef<Map<string, number>>(new Map());
  const measuredRef = useRef(false);
  const lastResultRef = useRef<string>(""); // track last result to avoid duplicate logs

  useEffect(() => {
    // FIX #3: Call calculateSpreads only once after fonts load
    if (!measuredRef.current) {
      measureBlockHeights();
      measurePageDimensions();
      measuredRef.current = true;
    }

    if ("fonts" in document) {
      (document.fonts as any).ready.then(() => {
        // Re-measure to account for font metrics
        measureBlockHeights();
        measurePageDimensions();
        calculateSpreads();
      });
    } else {
      setTimeout(() => {
        calculateSpreads();
      }, 500);
    }

    function calculateSpreads() {
      // FIX #4: Measure page dimensions BEFORE calculating spreads
      // (already done above, but ensure consistency)

      // FIX #2: Break each ContentBlock into atomic blocks (each item = 1 block)
      const atomicBlocks: AtomicBlock[] = [];

      EDUCATION_CHAPTERS.forEach((chapter) => {
        chapter.pages.forEach((page) => {
          page.blocks.forEach((block, blockIdx) => {
            if (block.type === "checks") {
              const checks = block.items as string[];
              checks.forEach((item, itemIdx) => {
                const itemId = `${page.tag}-${blockIdx}-${itemIdx}`;
                const height = getAtomicBlockHeight(itemId, item, "check");
                atomicBlocks.push({
                  itemId,
                  itemTitle: item,
                  height,
                  chapterNum: chapter.id,
                  chapterTitle: chapter.chapterTitle,
                  pageTag: page.tag,
                });
              });
            } else if (block.type === "cards") {
              const cards = block.items as Array<{ icon: any; title: string; desc: string; id?: string }>;
              cards.forEach((card, itemIdx) => {
                const itemId = `${page.tag}-${blockIdx}-${card.id || itemIdx}`;
                const height = getAtomicBlockHeight(itemId, card.title, "card");
                atomicBlocks.push({
                  itemId,
                  itemTitle: card.title,
                  height,
                  chapterNum: chapter.id,
                  chapterTitle: chapter.chapterTitle,
                  pageTag: page.tag,
                });
              });
            }
          });
        });
      });

      // FIX #1: Assertion - check that all blocks are present
      const totalBlocksInData = EDUCATION_CHAPTERS.reduce((sum, ch) => {
        return (
          sum +
          ch.pages.reduce((pageSum, page) => {
            return (
              pageSum +
              page.blocks.reduce((blockSum, block) => {
                const itemCount = Array.isArray(block.items) ? block.items.length : 0;
                return blockSum + itemCount;
              }, 0)
            );
          }, 0)
        );
      }, 0);

      // FIX #1A: Pagination by chapter - each chapter starts on new spread, left page
      const newSpreads: Spread[] = [];
      let spreadNum = 1;

      EDUCATION_CHAPTERS.forEach((chapter) => {
        // Get all atomic blocks for this chapter
        const chapterAtomicBlocks = atomicBlocks.filter((b) => b.chapterNum === chapter.id);

        if (chapterAtomicBlocks.length === 0) return; // Skip empty chapters

        let leftBlocks: AtomicBlock[] = [];
        let rightBlocks: AtomicBlock[] = [];
        let leftPageHeight = HEADER_HEIGHT + FOOTER_HEIGHT;
        let rightPageHeight = HEADER_HEIGHT + FOOTER_HEIGHT;
        let isFirstSpreadOfChapter = true;

        chapterAtomicBlocks.forEach((atomicBlock, blockIdx) => {
          const blockHeight = atomicBlock.height;
          const blockWithGap = blockHeight + 12; // gap from CSS

          // FIX #2: Check if single block is too large
          if (blockHeight > USABLE_HEIGHT) {
            console.error(
              `%c❌ ATOMIC BLOCK TOO LARGE: "[${chapter.id}] ${atomicBlock.itemTitle}" (${blockHeight}px) exceeds usable height (${USABLE_HEIGHT}px)`,
              "color: #F05A28; font-weight: bold;"
            );
            return; // skip this block
          }

          const leftContentHeight = leftPageHeight - HEADER_HEIGHT - FOOTER_HEIGHT;
          const rightContentHeight = rightPageHeight - HEADER_HEIGHT - FOOTER_HEIGHT;

          // Try left page first (but left must be first page of chapter)
          if (leftBlocks.length === 0 || (leftContentHeight + blockWithGap <= USABLE_HEIGHT)) {
            leftBlocks.push(atomicBlock);
            leftPageHeight += blockWithGap;
          }
          // Then right page
          else if (rightContentHeight + blockWithGap <= USABLE_HEIGHT) {
            rightBlocks.push(atomicBlock);
            rightPageHeight += blockWithGap;
          }
          // If right page full, finalize spread and start new one (within same chapter)
          else {
            if (leftBlocks.length > 0 || rightBlocks.length > 0) {
              const finalRightContentHeight = rightPageHeight - HEADER_HEIGHT - FOOTER_HEIGHT;
              const finalRightRemaining = USABLE_HEIGHT - finalRightContentHeight;
              const shouldShowProduct = finalRightRemaining > PRODUCT_IMAGE_MIN_HEIGHT + PRODUCT_MARGIN;

              newSpreads.push({
                pageNum: spreadNum++,
                chapterNum: chapter.id,
                chapterTitle: chapter.chapterTitle,
                pageTag: leftBlocks[0]?.pageTag || "",
                leftBlocks: [...leftBlocks],
                rightBlocks: [...rightBlocks],
                showProductImage: shouldShowProduct,
                rightPageHeightUsed: finalRightContentHeight,
                rightPageHeightRemaining: finalRightRemaining,
              });
            }

            // Start new spread with this block on left page
            leftBlocks = [atomicBlock];
            rightBlocks = [];
            leftPageHeight = HEADER_HEIGHT + FOOTER_HEIGHT + blockWithGap;
            rightPageHeight = HEADER_HEIGHT + FOOTER_HEIGHT;
            isFirstSpreadOfChapter = false;
          }
        });

        // Finalize last spread of chapter
        if (leftBlocks.length > 0 || rightBlocks.length > 0) {
          const finalRightContentHeight = rightPageHeight - HEADER_HEIGHT - FOOTER_HEIGHT;
          const finalRightRemaining = USABLE_HEIGHT - finalRightContentHeight;
          const shouldShowProduct = finalRightRemaining > PRODUCT_IMAGE_MIN_HEIGHT + PRODUCT_MARGIN;

          newSpreads.push({
            pageNum: spreadNum++,
            chapterNum: chapter.id,
            chapterTitle: chapter.chapterTitle,
            pageTag: leftBlocks[0]?.pageTag || "",
            leftBlocks: [...leftBlocks],
            rightBlocks: [...rightBlocks],
            showProductImage: shouldShowProduct,
            rightPageHeightUsed: finalRightContentHeight,
            rightPageHeightRemaining: finalRightRemaining,
          });
        }
      });

      // FIX #1: Verify all blocks placed and each spread has only one chapter
      const totalBlocksPlaced = newSpreads.reduce((sum, s) => sum + s.leftBlocks.length + s.rightBlocks.length, 0);

      if (totalBlocksPlaced !== totalBlocksInData) {
        const missingBlocks = atomicBlocks.filter(
          (ab) =>
            !newSpreads.some(
              (s) => s.leftBlocks.some((lb) => lb.itemId === ab.itemId) || s.rightBlocks.some((rb) => rb.itemId === ab.itemId)
            )
        );
        console.error(
          `%c❌ MISSING BLOCKS: ${missingBlocks.length}/${totalBlocksInData} blocks not placed. Missing: ${missingBlocks.map((b) => `[Bab ${b.chapterNum}] ${b.itemTitle}`).join(", ")}`,
          "color: #F05A28; font-weight: bold;"
        );
      }

      // FIX #1B: Verify no mixed chapters in spreads
      newSpreads.forEach((spread) => {
        const leftChapters = new Set(spread.leftBlocks.map((b) => b.chapterNum));
        const rightChapters = new Set(spread.rightBlocks.map((b) => b.chapterNum));
        const allChapters = new Set([...leftChapters, ...rightChapters]);

        if (allChapters.size > 1) {
          console.error(
            `%c❌ MIXED CHAPTERS in Spread ${spread.pageNum}: Left chapters [${[...leftChapters].join(", ")}], Right chapters [${[...rightChapters].join(", ")}]. Each spread must have only one chapter.`,
            "color: #F05A28; font-weight: bold;"
          );
        }
      });

      // FIX #3: Only log if result changed (avoid duplicates)
      const resultKey = newSpreads.map((s) => `${s.chapterNum}:${s.leftBlocks.length}/${s.rightBlocks.length}`).join("|");
      if (resultKey !== lastResultRef.current) {
        lastResultRef.current = resultKey;

        setSpreads(newSpreads);

        // Store spreads on window for testing
        (window as any).__spreadsData = newSpreads;
        (window as any).__spreadsLoaded = true;

        // Log each spread with chapter info
        console.log(
          `%c[Pagination] Created ${newSpreads.length} spreads with ${totalBlocksPlaced} atomic blocks`,
          "color: #0563C1; font-weight: bold;"
        );

        newSpreads.forEach((spread) => {
          const leftTitles = spread.leftBlocks
            .map((b) => `[Bab ${b.chapterNum}] ${b.itemTitle} (${b.height}px)`)
            .join(" | ");
          const rightTitles = spread.rightBlocks
            .map((b) => `[Bab ${b.chapterNum}] ${b.itemTitle} (${b.height}px)`)
            .join(" | ");

          console.log(`%c  Spread ${spread.pageNum}: ${spread.chapterTitle}`, "color: #0563C1; font-weight: bold;");
          console.log(`    Left: ${leftTitles || "(empty)"}`);
          console.log(`    Right: ${rightTitles || "(empty)"}`);
          console.log(`    Right remaining: ${spread.rightPageHeightRemaining}px | Product: ${spread.showProductImage ? "✅" : "❌"}`);
        });

        // Add callback for DOM overflow check
        (window as any).__checkSpreadOverflow = (spreadNum: number, side: "left" | "right", contentElement: HTMLElement) => {
          if (contentElement && contentElement.scrollHeight > contentElement.clientHeight) {
            console.warn(
              `%c⚠️ Spread ${spreadNum} ${side.toUpperCase()} PAGE DOM OVERFLOW: scrollHeight ${contentElement.scrollHeight}px > clientHeight ${contentElement.clientHeight}px`,
              "color: #F05A28; font-weight: bold;"
            );
          }
        };
      }
    }
  }, [pages]);

  function measureBlockHeights() {
    const container = document.createElement("div");
    container.style.cssText = `
      position: absolute;
      visibility: hidden;
      width: ${PAGE_CONTENT_WIDTH}px;
      padding: ${PAGE_PADDING}px;
      background: white;
      pointer-events: none;
    `;
    document.body.appendChild(container);

    EDUCATION_CHAPTERS.forEach((chapter) => {
      chapter.pages.forEach((page) => {
        page.blocks.forEach((block, blockIdx) => {
          if (block.type === "checks") {
            const checks = block.items as string[];
            checks.forEach((item, itemIdx) => {
              const itemId = `${page.tag}-${blockIdx}-${itemIdx}`;
              if (!atomicHeightsRef.current.has(itemId)) {
                const blockElement = renderCheckItemForMeasurement(item);
                container.appendChild(blockElement);
                const height = blockElement.getBoundingClientRect().height;
                atomicHeightsRef.current.set(itemId, height);
                container.removeChild(blockElement);
              }
            });
          } else if (block.type === "cards") {
            const cards = block.items as Array<{ icon: any; title: string; desc: string; id?: string }>;
            cards.forEach((card, itemIdx) => {
              const itemId = `${page.tag}-${blockIdx}-${card.id || itemIdx}`;
              if (!atomicHeightsRef.current.has(itemId)) {
                const blockElement = renderCardItemForMeasurement(card);
                container.appendChild(blockElement);
                const height = blockElement.getBoundingClientRect().height;
                atomicHeightsRef.current.set(itemId, height);
                container.removeChild(blockElement);
              }
            });
          }
        });
      });
    });

    document.body.removeChild(container);
  }

  function measurePageDimensions() {
    const sampleContainer = document.createElement("div");
    sampleContainer.style.cssText = `
      position: absolute;
      visibility: hidden;
      width: 480px;
      height: 640px;
      padding: 40px;
      background: white;
      pointer-events: none;
      display: flex;
      flex-direction: column;
      font-family: 'Plus Jakarta Sans', sans-serif;
    `;
    document.body.appendChild(sampleContainer);

    // Measure full header (tag + title + lead)
    const header = document.createElement("div");
    header.style.cssText = "margin-bottom: 20px;";
    header.innerHTML = `
      <span style="display: inline-block; font-size: 11px; font-weight: 700; letter-spacing: 0.1em; color: #0563C1; background: #E8F4FC; padding: 5px 12px; border-radius: 999px; margin-bottom: 8px; text-transform: uppercase;">HALAMAN 1 · SOLUSI</span>
      <h2 style="font-size: 24px; font-weight: 800; color: #1A2B3C; margin: 0 0 8px 0; line-height: 1.2;">Mengenal PHMB Dengan Panjang Teks</h2>
      <p style="font-size: 14px; line-height: 1.5; color: #2D3E50; margin: 0;">N3 BAC berbasis PHMB (Polyhexamethylene Biguanide), antimikroba spektrum luas yang membantu membersihkan area luka dan menjaga kebersihannya selama proses pemulihan.</p>
    `;
    sampleContainer.appendChild(header);
    const measuredHeaderHeight = header.getBoundingClientRect().height;
    if (measuredHeaderHeight > 0) {
      HEADER_HEIGHT = measuredHeaderHeight;
    }

    // Measure footer
    const footer = document.createElement("div");
    footer.style.cssText = "position: absolute; bottom: 12px; right: 20px; font-size: 11px; font-weight: 600; color: #7A8B9C;";
    footer.textContent = "1";
    sampleContainer.appendChild(footer);
    const measuredFooterHeight = footer.getBoundingClientRect().height;
    if (measuredFooterHeight > 0) {
      FOOTER_HEIGHT = measuredFooterHeight;
    }

    USABLE_HEIGHT = PAGE_HEIGHT - PAGE_PADDING - PAGE_PADDING - HEADER_HEIGHT - FOOTER_HEIGHT;

    document.body.removeChild(sampleContainer);
  }

  function getAtomicBlockHeight(itemId: string, itemTitle: string, type: "check" | "card"): number {
    return atomicHeightsRef.current.get(itemId) || (type === "check" ? 70 : 100);
  }

  return spreads;
}

function renderCheckItemForMeasurement(item: string): HTMLElement {
  const div = document.createElement("div");
  div.style.cssText =
    'display: flex; gap: 10px; font-size: 13px; line-height: 1.5; color: #1A2B3C; background: #F4F9FC; padding: 10px 12px; border-radius: 8px; border: 1px solid rgba(5, 99, 193, 0.08); margin-bottom: 10px; font-family: "Plus Jakarta Sans", sans-serif;';
  div.innerHTML = `
    <svg style="width: 20px; height: 20px; flex-shrink: 0; margin-top: 1px;" viewBox="0 0 24 24" fill="#0563C1" stroke="white" stroke-width="2">
      <polyline points="20 6 9 17 4 12"></polyline>
    </svg>
    <span>${item}</span>
  `;
  return div;
}

function renderCardItemForMeasurement(card: { title: string; desc: string }): HTMLElement {
  const div = document.createElement("div");
  div.style.cssText =
    'display: flex; gap: 10px; padding: 12px; border-radius: 10px; background: #F4F9FD; border: 1px solid #DCEBF7; margin-bottom: 8px; font-family: "Plus Jakarta Sans", sans-serif;';
  div.innerHTML = `
    <div style="width: 32px; height: 32px; flex-shrink: 0; border-radius: 8px; background: #E8F4FC; color: #0563C1; display: flex; align-items: center; justify-content: center; margin-top: 2px;"></div>
    <div style="flex: 1;">
      <h4 style="font-size: 13px; font-weight: 700; color: #1A2B3C; margin: 0 0 2px 0; line-height: 1.3;">${card.title}</h4>
      <p style="font-size: 12px; line-height: 1.4; color: #2D3E50; margin: 0;">${card.desc}</p>
    </div>
  `;
  return div;
}
