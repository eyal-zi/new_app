import { type Ref, useState } from 'react';

import { ActionableImageTile } from '@/shared/components/actionable-image-tile/actionable-image-tile';
import { type ImageTileFit } from '@/shared/components/image-tile/types';
import { type ImageDownloadFormat } from '@/shared/constants';
import { downloadFile } from '@/shared/utils/download-file';

import { DEFAULT_EMPTY_MESSAGE, DEFAULT_GALLERY_GAP } from './consts';
import {
  EmptyMessage,
  GalleryGrid,
  GalleryItem,
  GalleryRow,
} from './image-gallery.styles';
import { ImageLightbox } from './image-lightbox/image-lightbox';
import { type GalleryImage } from './types';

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
  /**
   * Adds a select checkbox to each tile (ctrl/cmd + click toggles it too).
   * The caller owns the selection: `selectedIds` holds the `getId` of each
   * selected item.
   */
  selection?: {
    selectedIds: ReadonlySet<string>;
    onToggle: (item: T) => void;
  };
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
   * theme spacing units. Takes precedence over `columns`.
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
  selection,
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
      <GalleryItem key={getId(item)} role="listitem">
        <ActionableImageTile
          src={image.thumbnailSrc ?? image.src}
          alt={image.alt}
          caption={image.caption}
          fit={fit}
          zoomOnWheel={zoomOnWheel}
          onClick={isInteractive ? () => select(item, index) : undefined}
          onDownload={downloadable ? download : undefined}
          selection={
            selection && {
              selected: selection.selectedIds.has(getId(item)),
              onChange: () => selection.onToggle(item),
            }
          }
          onDelete={onDelete && (() => onDelete(item, index))}
          deleteLabel={deleteLabel}
          controlsOnHover={controlsOnHover}
          deleteButtonRef={getDeleteButtonRef?.(item)}
        />
      </GalleryItem>
    );
  };

  const tiles = items.map(renderTile);
  const listProps = { role: 'list', 'aria-label': label, gap };

  return (
    <>
      {rowTileWidth === undefined ? (
        <GalleryGrid {...listProps} columns={columns}>
          {tiles}
        </GalleryGrid>
      ) : (
        <GalleryRow {...listProps} tileWidth={rowTileWidth}>
          {tiles}
        </GalleryRow>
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
