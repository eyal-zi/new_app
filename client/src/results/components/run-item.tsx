import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import {
  AccordionDetails,
  AccordionSummary,
  Button,
  Typography,
} from '@mui/material';
import { useId, useMemo, useState } from 'react';

import type { RunImageDto, RunImagesDto } from '@/api/generated/model';
import { ImageGallery } from '@/shared/components/image-gallery/image-gallery';

import {
  getViewAllImagesLabel,
  NO_RUN_IMAGES_MESSAGE,
  RUN_ALL_IMAGES_WIDTH,
  RUN_LATEST_IMAGE_WIDTH,
  SHOW_LATEST_IMAGE_LABEL,
} from '../consts';
import { sortRunImages } from '../utils/sort-run-images';
import { RunAccordion, ToggleRow } from './run-item.styles';

const getImageId = ({ image_name, url }: RunImageDto) => `${image_name}:${url}`;
const getGalleryImage = ({ image_name, url }: RunImageDto) => ({
  src: url,
  alt: image_name,
  caption: image_name,
});

/** One run of a training session: its latest image, or all of them in order. */
export const RunItem = ({ run }: { run: RunImagesDto }) => {
  // Kept here, not in the details, which unmount whenever the accordion closes.
  const [showAll, setShowAll] = useState(false);
  const galleryId = useId();

  const images = useMemo(() => sortRunImages(run.images), [run.images]);
  const visibleImages = showAll ? images : images.slice(-1);

  const toggleShowAll = () => setShowAll((current) => !current);

  return (
    // Uncontrolled and closed by default.
    <RunAccordion
      disableGutters
      slotProps={{ transition: { unmountOnExit: true } }}
    >
      <AccordionSummary expandIcon={<ExpandMoreIcon />}>
        <Typography variant="h6">{run.run_name}</Typography>
      </AccordionSummary>
      <AccordionDetails>
        <div id={galleryId}>
          <ImageGallery
            items={visibleImages}
            getId={getImageId}
            getImage={getGalleryImage}
            label={run.run_name}
            rowTileWidth={
              showAll ? RUN_ALL_IMAGES_WIDTH : RUN_LATEST_IMAGE_WIDTH
            }
            fit="contain"
            downloadable
            controlsOnHover
            emptyMessage={NO_RUN_IMAGES_MESSAGE}
          />
        </div>
        {images.length > 1 && (
          <ToggleRow>
            <Button
              variant="outlined"
              onClick={toggleShowAll}
              aria-expanded={showAll}
              aria-controls={galleryId}
            >
              {showAll
                ? SHOW_LATEST_IMAGE_LABEL
                : getViewAllImagesLabel(images.length)}
            </Button>
          </ToggleRow>
        )}
      </AccordionDetails>
    </RunAccordion>
  );
};
