import { Box, Button } from '@mui/material';
import { useId, useState } from 'react';

import type { RunImageDto, RunImagesDto } from '@/api/generated/model';
import { ImageGallery } from '@/shared/components/image-gallery/image-gallery';

import type { SelectedImage } from '../../types';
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
  selectedIds: ReadonlySet<string>;
  onToggleImage: (image: SelectedImage) => void;
};

/** One run of a training session: its latest image, or all of them in order. */
export const RunItem = ({ run, selectedIds, onToggleImage }: RunItemProps) => {
  const [showAll, setShowAll] = useState(false);
  const galleryId = useId();

  const images = sortRunImages(run.images);
  const visibleImages = showAll ? images : images.slice(-1);

  // Ids are scoped to the run, as image names are only unique within one.
  const getSelectedImage = (item: RunImageDto): SelectedImage => ({
    id: `${run.run_id}:${getImageId(item)}`,
    src: item.url,
    label: `${run.run_name} - ${item.image_name}`,
  });

  const toggleImage = (item: RunImageDto) =>
    onToggleImage(getSelectedImage(item));

  const toggleShowAll = () => setShowAll((current) => !current);

  return (
    <ResultAccordion title={run.run_name}>
      <Box id={galleryId}>
        <ImageGallery
          items={visibleImages}
          getId={(item) => getSelectedImage(item).id}
          getImage={getGalleryImage}
          label={run.run_name}
          rowTileWidth={showAll ? RUN_ALL_IMAGES_WIDTH : RUN_LATEST_IMAGE_WIDTH}
          fit="contain"
          downloadable
          selection={{ selectedIds, onToggle: toggleImage }}
          controlsOnHover
          emptyMessage={NO_RUN_IMAGES_MESSAGE}
        />
      </Box>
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
    </ResultAccordion>
  );
};
