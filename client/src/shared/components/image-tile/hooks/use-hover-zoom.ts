import { useEffect, useRef } from 'react';

import {
  HOVER_ZOOM_MAX_SCALE,
  HOVER_ZOOM_MIN_SCALE,
  HOVER_ZOOM_STEP,
} from '../consts';

/**
 * Zooms the element's first child with the scroll wheel while the pointer is
 * over the element, keeping the point under the pointer in place. Moving the
 * pointer doesn't move the image, and the zoom stays when the pointer leaves.
 * Done on the DOM directly, since it changes on every wheel tick and React
 * doesn't need to know about it.
 */
export const useHoverZoom = <T extends HTMLElement>(enabled: boolean) => {
  const frameRef = useRef<T>(null);

  useEffect(() => {
    const frame = frameRef.current;
    const target = frame?.firstElementChild;

    if (!enabled || !frame || !(target instanceof HTMLElement)) {
      return undefined;
    }

    let scale = HOVER_ZOOM_MIN_SCALE;
    let offsetX = 0;
    let offsetY = 0;

    target.style.transformOrigin = '0 0';

    const apply = () => {
      target.style.transform =
        scale === HOVER_ZOOM_MIN_SCALE
          ? ''
          : `translate(${offsetX}px, ${offsetY}px) scale(${scale})`;
    };

    const handleWheel = (event: WheelEvent) => {
      // Not passive (see below), so the page doesn't scroll while zooming.
      event.preventDefault();

      const rect = frame.getBoundingClientRect();
      const pointerX = event.clientX - rect.left;
      const pointerY = event.clientY - rect.top;

      const factor = event.deltaY < 0 ? HOVER_ZOOM_STEP : 1 / HOVER_ZOOM_STEP;
      const nextScale = Math.min(
        HOVER_ZOOM_MAX_SCALE,
        Math.max(HOVER_ZOOM_MIN_SCALE, scale * factor),
      );
      const ratio = nextScale / scale;

      // Keeps the point under the pointer fixed, and the image covering the frame.
      offsetX = pointerX - (pointerX - offsetX) * ratio;
      offsetY = pointerY - (pointerY - offsetY) * ratio;
      offsetX = Math.min(0, Math.max(rect.width * (1 - nextScale), offsetX));
      offsetY = Math.min(0, Math.max(rect.height * (1 - nextScale), offsetY));
      scale = nextScale;
      apply();
    };

    const reset = () => {
      scale = HOVER_ZOOM_MIN_SCALE;
      offsetX = 0;
      offsetY = 0;
      apply();
    };

    // React's `onWheel` is passive, so `preventDefault` needs a native listener.
    frame.addEventListener('wheel', handleWheel, { passive: false });

    return () => {
      frame.removeEventListener('wheel', handleWheel);
      reset();
    };
  }, [enabled]);

  return frameRef;
};
