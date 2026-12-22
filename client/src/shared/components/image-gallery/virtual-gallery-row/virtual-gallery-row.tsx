import { useTheme } from '@mui/material/styles';
import { useVirtualizer } from '@tanstack/react-virtual';
import { type ReactNode, useLayoutEffect, useRef, useState } from 'react';

import { GALLERY_ROW_OVERSCAN } from './consts';
import {
  Probe,
  RowItem,
  RowScroller,
  RowTrack,
} from './virtual-gallery-row.styles';

type VirtualGalleryRowProps = {
  count: number;
  getKey: (index: number) => string;
  renderTile: (index: number) => ReactNode;
  /** Space between tiles, in theme spacing units. */
  gap: number;
  /** Width of a tile, in theme spacing units. */
  tileWidth: number;
  label?: string;
};

/**
 * A single row of fixed-width tiles that scrolls horizontally, rendering only
 * the tiles near the visible part of the row.
 */
export const VirtualGalleryRow = ({
  count,
  getKey,
  renderTile,
  gap,
  tileWidth,
  label,
}: VirtualGalleryRowProps) => {
  const theme = useTheme();
  const scrollerRef = useRef<HTMLDivElement>(null);
  const tileProbeRef = useRef<HTMLDivElement>(null);
  const gapProbeRef = useRef<HTMLDivElement>(null);
  // In px. Zero until measured, when nothing is rendered yet.
  const [tileSize, setTileSize] = useState(0);
  const [gapSize, setGapSize] = useState(0);

  const virtualizer = useVirtualizer({
    count,
    horizontal: true,
    getScrollElement: () => scrollerRef.current,
    estimateSize: () => tileSize,
    gap: gapSize,
    getItemKey: getKey,
    overscan: GALLERY_ROW_OVERSCAN,
  });

  // Every tile has the same size, so the virtualizer never measures them: it's
  // told the size, and told again when the tile width or the row's width
  // (which caps it) changes.
  useLayoutEffect(() => {
    const tileProbe = tileProbeRef.current;
    const gapProbe = gapProbeRef.current;

    if (!tileProbe || !gapProbe) {
      return;
    }

    const measure = () => {
      setTileSize(tileProbe.getBoundingClientRect().width);
      setGapSize(gapProbe.getBoundingClientRect().width);
    };

    const observer = new ResizeObserver(measure);

    measure();
    observer.observe(tileProbe);
    observer.observe(gapProbe);

    return () => observer.disconnect();
  }, []);

  useLayoutEffect(() => {
    virtualizer.measure();
  }, [virtualizer, tileSize]);

  return (
    <RowScroller ref={scrollerRef}>
      <Probe
        ref={tileProbeRef}
        style={{ width: `min(${theme.spacing(tileWidth)}, 100cqw)` }}
      />
      <Probe ref={gapProbeRef} style={{ width: theme.spacing(gap) }} />
      <RowTrack
        role="list"
        aria-label={label}
        style={{ width: virtualizer.getTotalSize(), height: tileSize }}
      >
        {virtualizer.getVirtualItems().map((virtualTile) => (
          <RowItem
            key={virtualTile.key}
            role="listitem"
            aria-setsize={count}
            aria-posinset={virtualTile.index + 1}
            style={{
              width: tileSize,
              transform: `translateX(${virtualTile.start}px)`,
            }}
          >
            {renderTile(virtualTile.index)}
          </RowItem>
        ))}
      </RowTrack>
    </RowScroller>
  );
};
