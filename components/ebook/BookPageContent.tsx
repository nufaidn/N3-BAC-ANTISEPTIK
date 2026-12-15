import { useEffect, useRef, useState } from "react";
import { Check, Maximize2 } from "lucide-react";
import { AtomicBlock } from "@/components/ebook/usePagination";
import { ContentBlock } from "@/data/educationBook";
import styles from "./BookPageContent.module.css";

interface BookPageContentProps {
  blocks: AtomicBlock[];
  fullBlocks?: ContentBlock[];
  tag?: string;
  title?: string;
  lead?: string;
  pageNumber?: number;
  showProductImage?: boolean;
  productImageSrc?: string;
  productVideoSrc?: string;
  spreadNum?: number;
  side?: "left" | "right";
  footerLabel?: string;
}

export default function BookPageContent({
  blocks,
  fullBlocks,
  tag,
  title,
  lead,
  pageNumber,
  showProductImage,
  productImageSrc,
  productVideoSrc,
  spreadNum,
  side,
  footerLabel,
}: BookPageContentProps) {
  const contentRef = useRef<HTMLDivElement>(null);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);

  // Check for DOM overflow after render
  useEffect(() => {
    if (contentRef.current && spreadNum && side && (window as any).__checkSpreadOverflow) {
      (window as any).__checkSpreadOverflow(spreadNum, side, contentRef.current);
    }
  }, [spreadNum, side, blocks]);

  const toggleFullscreen = () => {
    if (!videoRef.current) return;
    if (!document.fullscreenElement) {
      videoRef.current.requestFullscreen().catch((err) => {
        console.error('Fullscreen error:', err);
      });
    } else {
      document.exitFullscreen();
    }
  };

  return (
    <div className={styles.pageContainer} ref={contentRef} data-testid={`content-${side}`}>
      {/* Header */}
      {(tag || title || lead) && (
        <div className={styles.header}>
          {tag && <span className={styles.tag}>{tag}</span>}
          {title && <h2 className={styles.title}>{title}</h2>}
          {lead && <p className={styles.lead}>{lead}</p>}
        </div>
      )}

      {/* Content Blocks */}
      {fullBlocks && fullBlocks.length > 0 ? (
        <div className={styles.content}>
          {fullBlocks.map((block, bIdx) => {
            if (block.type === "checks") {
              return (
                <ul key={bIdx} className={styles.checks}>
                  {block.items.map((item, iIdx) => {
                    const text = typeof item === "string" ? item : item.title;
                    return (
                      <li key={iIdx} className={styles.checkItem}>
                        <Check size={16} className={styles.checkIcon} />
                        <span>{text}</span>
                      </li>
                    );
                  })}
                </ul>
              );
            }
            return (
              <div key={bIdx} className={styles.cardsGrid}>
                {block.items.map((item, iIdx) => {
                  if (typeof item === "string") return null;
                  const Icon = item.icon;
                  return (
                    <div key={iIdx} className={styles.card}>
                      <div className={styles.cardIcon}>
                        <Icon size={16} />
                      </div>
                      <div className={styles.cardContent}>
                        <h3 className={styles.cardTitle}>{item.title}</h3>
                        <p className={styles.cardDesc}>{item.desc}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            );
          })}
        </div>
      ) : blocks.length > 0 ? (
        <div className={styles.content} data-chapter={blocks[0]?.chapterNum}>
          {blocks.map((atomicBlock) => (
            <div key={atomicBlock.itemId} className={styles.block} data-chapter={atomicBlock.chapterNum}>
              {atomicBlock.itemTitle && (
                <div className={styles.checkItem}>
                  <Check size={16} className={styles.checkIcon} />
                  <span>{atomicBlock.itemTitle}</span>
                </div>
              )}
            </div>
          ))}
        </div>
      ) : null}

      {/* Product Image/Video (jika ada ruang) */}
      {showProductImage && productVideoSrc ? (
        <div className={styles.productArea}>
          <div className={styles.videoWrapper}>
            <video
              ref={videoRef}
              src={productVideoSrc}
              autoPlay
              muted
              loop
              playsInline
              className={styles.productVideo}
            />
            <button
              className={styles.fullscreenButton}
              onClick={toggleFullscreen}
              aria-label="Fullscreen video"
            >
              <Maximize2 size={16} />
            </button>
          </div>
        </div>
      ) : showProductImage && productImageSrc ? (
        <div className={styles.productArea}>
          <img
            src={productImageSrc}
            alt="N3 BAC Product"
            className={styles.productImage}
          />
        </div>
      ) : null}

      {/* Page Corner Footer (left page -> bottom-left, right page -> bottom-right) */}
      {(pageNumber !== undefined || footerLabel) && (
        <div
          className={`${styles.pageFooter} ${
            side === "left" ? styles.pageFooterLeft : styles.pageFooterRight
          }`}
        >
          {side === "left" ? (
            <>
              {pageNumber !== undefined && <span className={styles.pageNum}>{pageNumber}</span>}
              {footerLabel && <span className={styles.footerLabel}>{footerLabel}</span>}
            </>
          ) : (
            <>
              {footerLabel && <span className={styles.footerLabel}>{footerLabel}</span>}
              {pageNumber !== undefined && <span className={styles.pageNum}>{pageNumber}</span>}
            </>
          )}
        </div>
      )}
    </div>
  );
}
