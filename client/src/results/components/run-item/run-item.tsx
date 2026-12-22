import { Box, Button } from '@mui/material';
import { useId } from 'react';

import type { RunImageDto, RunImagesDto } from '@/api/generated/model';
import { ImageGallery } from '@/shared/components/image-gallery/image-gallery';

import { ResultAccordion } from '../result-accordion/result-accordion';
import { ToggleRow } from '../toggle-row/toggle-row.styles';
import {
  getViewAllImagesLabel,
  NO_RUN_IMAGES_MESSAGE,
  RUN_ALL_IMAGES_WIDTH,
  RUN_LATEST_IMAGE_WIDTH,
  SHOW_LATEST_IMAGE_LABEL,
} from './consts';
import { sortRunImages } from './utils/sort-run-images';

const getImageId = ({ image_name, url }: RunImageDto) => `${image_name}:${url}`;
const getGalleryImage = ({ image_name, url }: RunImageDto) => ({
  src: url,
  alt: image_name,
  caption: image_name,
});

type RunItemProps = {
  run: RunImagesDto;
  expanded: boolean;
  onToggleExpanded: () => void;
  /** Whether all of the run's images show, rather than only the latest. */
  showAll: boolean;
  onToggleShowAll: () => void;
};

/**
 * One run of a training session: its latest image, or all of them in order.
 * Its state lives in the parent, since the run unmounts when scrolled away.
 */
export const RunItem = ({
  run,
  expanded,
  onToggleExpanded,
  showAll,
  onToggleShowAll,
}: RunItemProps) => {
  const galleryId = useId();

  const images = sortRunImages(run.images);
  const visibleImages = showAll ? images : images.slice(-1);

  return (
    <ResultAccordion
      title={run.run_name}
      expanded={expanded}
      onToggle={onToggleExpanded}
    >
      <Box id={galleryId}>
        <ImageGallery
          items={visibleImages}
          getId={getImageId}
          getImage={getGalleryImage}
          label={run.run_name}
          rowTileWidth={showAll ? RUN_ALL_IMAGES_WIDTH : RUN_LATEST_IMAGE_WIDTH}
          fit="contain"
          downloadable
          controlsOnHover
          emptyMessage={NO_RUN_IMAGES_MESSAGE}
        />
      </Box>
      {images.length > 1 && (
        <ToggleRow>
          <Button
            variant="outlined"
            onClick={onToggleShowAll}
            aria-expanded={showAll}
            aria-controls={galleryId}
          >
            {showAll
              ? SHOW_LATEST_IMAGE_LABEL
              : getViewAllImagesLabel(images.length)}
          </Button>
        </ToggleRow>
      )}
    </ResultAccordion>
  );
};
