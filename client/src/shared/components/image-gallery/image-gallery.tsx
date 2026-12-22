import { type Ref, useState } from 'react';

import { ActionableImageTile } from '@/shared/components/actionable-image-tile/actionable-image-tile';
import { type ImageTileFit } from '@/shared/components/image-tile/types';
import { type ImageDownloadFormat } from '@/shared/constants';
import { downloadFile } from '@/shared/utils/download-file';

import { DEFAULT_EMPTY_MESSAGE, DEFAULT_GALLERY_GAP } from './consts';
import { EmptyMessage, GalleryGrid, GalleryItem } from './image-gallery.styles';
import { ImageLightbox } from './image-lightbox/image-lightbox';
import { type GalleryImage } from './types';
import { VirtualGalleryRow } from './virtual-gallery-row/virtual-gallery-row';

export type ImageGalleryProps<T> = {
  items: readonly T[];
  getId: (item: T) => string;
  /**
   * Maps a domain item to what the gallery needs to render it. Called on every
   * render for each item, so keep it cheap and pure.
   */
  getImage: (item: T) => GalleryImage;
  /** Called when a tile is activated, before the lightbox opens. */
  onItemClick?: (item: T, index: number) => void;
  /**
   * Shows a delete button on each tile. It sits outside the tile's click area,
   * so using it doesn't open the lightbox.
   */
  onDelete?: (item: T, index: number) => void;
  /** Prefix of each delete button's label, e.g. "Remove image". */
  deleteLabel?: string;
  /** Ref for an item's delete button, e.g. to move focus to it. */
  getDeleteButtonRef?: (item: T) => Ref<HTMLButtonElement>;
  /**
   * Shows a download button on each tile that saves its full-size image
   * (`src`, not the thumbnail), like the lightbox's download button.
   */
  downloadable?: boolean;
  /**
   * Whether the tile controls (download, delete) only show on hover or focus.
   * Defaults to `false`, so delete buttons stay visible without hover.
   */
  controlsOnHover?: boolean;
  /** Open a full-screen viewer when a tile is clicked. Defaults to `true`. */
  lightbox?: boolean;
  /** Space between tiles, in theme spacing units. Defaults to `1`. */
  gap?: number;
  /**
   * Maximum number of columns. Fewer are used when tiles would get narrower
   * than the minimum width. Defaults to as many as fit.
   */
  columns?: number;
  /**
   * Lays the tiles out in one horizontally scrollable row, each this wide, in
   * theme spacing units. Takes precedence over `columns`. Only the tiles near
   * the visible part of the row are rendered.
   */
  rowTileWidth?: number;
  /** How images fill their tiles. `contain` never crops them. Defaults to `cover`. */
  fit?: ImageTileFit;
  /**
   * Zoom a tile's image with the scroll wheel while the pointer is over it,
   * and drag it to pan while zoomed in; double-click resets the zoom. While a
   * tile is zoomed, mouse clicks and drags on it don't count as clicks, so
   * they don't open the lightbox (the keyboard still does).
   */
  zoomOnWheel?: boolean;
  emptyMessage?: string;
  /** Accessible name for the gallery list. */
  label?: string;
};

export const ImageGallery = <T,>({
  items,
  getId,
  getImage,
  onItemClick,
  onDelete,
  deleteLabel,
  getDeleteButtonRef,
  downloadable = false,
  controlsOnHover = false,
  lightbox = true,
  gap = DEFAULT_GALLERY_GAP,
  columns,
  rowTileWidth,
  fit,
  zoomOnWheel,
  emptyMessage = DEFAULT_EMPTY_MESSAGE,
  label,
}: ImageGalleryProps<T>) => {
  // Tracked by id so the lightbox keeps showing the same image if `items` are
  // reordered or change around it. Kept separate from `isLightboxOpen` so the
  // last image stays rendered while the lightbox runs its close transition.
  const [activeId, setActiveId] = useState<string | null>(null);
  const [isLightboxOpen, setIsLightboxOpen] = useState(false);
  const activeIndex = items.findIndex((item) => getId(item) === activeId);
  const activeItem = activeIndex === -1 ? undefined : items[activeIndex];

  // The open image was removed: close for real, so the lightbox doesn't
  // silently re-open if it comes back.
  if (isLightboxOpen && !activeItem) {
    setIsLightboxOpen(false);
  }

  if (!items.length) {
    return <EmptyMessage>{emptyMessage}</EmptyMessage>;
  }

  const isInteractive = lightbox || !!onItemClick;

  const close = () => setIsLightboxOpen(false);

  const step = (delta: number) => {
    const nextItem = items[(activeIndex + delta + items.length) % items.length];

    if (nextItem) {
      setActiveId(getId(nextItem));
    }
  };

  const showNext = () => step(1);
  const showPrevious = () => step(-1);

  const select = (item: T, index: number) => {
    onItemClick?.(item, index);

    if (lightbox) {
      setActiveId(getId(item));
      setIsLightboxOpen(true);
    }
  };

  const renderTile = (item: T, index: number) => {
    const image = getImage(item);
    const download = (format?: ImageDownloadFormat) =>
      downloadFile(image.src, { fallbackName: image.alt, format });

    return (
      <ActionableImageTile
        src={image.thumbnailSrc ?? image.src}
        alt={image.alt}
        caption={image.caption}
        fit={fit}
        zoomOnWheel={zoomOnWheel}
        onClick={isInteractive ? () => select(item, index) : undefined}
        onDownload={downloadable ? download : undefined}
        onDelete={onDelete && (() => onDelete(item, index))}
        deleteLabel={deleteLabel}
        controlsOnHover={controlsOnHover}
        deleteButtonRef={getDeleteButtonRef?.(item)}
      />
    );
  };

  const renderGridTile = (item: T, index: number) => (
    <GalleryItem key={getId(item)} role="listitem">
      {renderTile(item, index)}
    </GalleryItem>
  );

  const renderRowTile = (index: number) => {
    const item = items[index];

    return item === undefined ? null : renderTile(item, index);
  };

  const getRowKey = (index: number) => {
    const item = items[index];

    return item === undefined ? String(index) : getId(item);
  };

  return (
    <>
      {rowTileWidth === undefined ? (
        <GalleryGrid role="list" aria-label={label} gap={gap} columns={columns}>
          {items.map(renderGridTile)}
        </GalleryGrid>
      ) : (
        <VirtualGalleryRow
          count={items.length}
          getKey={getRowKey}
          renderTile={renderRowTile}
          gap={gap}
          tileWidth={rowTileWidth}
          label={label}
        />
      )}
      {lightbox && activeItem && (
        <ImageLightbox
          open={isLightboxOpen}
          image={getImage(activeItem)}
          imageId={getId(activeItem)}
          index={activeIndex}
          total={items.length}
          onClose={close}
          onNext={showNext}
          onPrevious={showPrevious}
        />
      )}
    </>
  );
};
