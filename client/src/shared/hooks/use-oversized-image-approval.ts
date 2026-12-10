import { useRef, useState } from 'react';

import { getImageDimensions } from '@/shared/utils/get-image-dimensions';
import { isOversizedImage } from '@/shared/utils/is-oversized-image';

export type PendingImage<Slot extends string = string> = {
  slot: Slot;
  file: File;
  width: number;
  height: number;
};

/**
 * Passes picked files on to `onAccept`, except oversized images, which wait
 * for the user to approve them. A slot names the place a file is picked for,
 * and holds one file.
 */
export const useOversizedImageApproval = <Slot extends string>(
  onAccept: (slot: Slot, file: File | null) => void,
) => {
  // A queue, since another slot can be filled before the first is answered.
  const [queue, setQueue] = useState<PendingImage<Slot>[]>([]);
  // Reading dimensions is async, so a newer pick must win over an older one.
  const latestPicks = useRef(new Map<Slot, File | null>());

  const pickFile = async (slot: Slot, file: File | null) => {
    latestPicks.current.set(slot, file);
    setQueue((current) => current.filter((item) => item.slot !== slot));

    if (!file) {
      onAccept(slot, null);
      return;
    }

    // An image that can't be decoded has no size to warn about.
    const dimensions = await getImageDimensions(file).catch(() => null);

    if (latestPicks.current.get(slot) !== file) {
      return;
    }

    if (dimensions && isOversizedImage(dimensions)) {
      setQueue((current) => [...current, { slot, file, ...dimensions }]);
      return;
    }

    onAccept(slot, file);
  };

  const pendingImage = queue[0] ?? null;

  const dismiss = () => setQueue((current) => current.slice(1));

  const approve = () => {
    if (pendingImage) {
      onAccept(pendingImage.slot, pendingImage.file);
      dismiss();
    }
  };

  return { pendingImage, pickFile, approve, dismiss };
};
