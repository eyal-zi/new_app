import { type RefCallback, type RefObject, useCallback, useRef } from 'react';

import {
  WHEEL_ZOOM_LINE_HEIGHT,
  WHEEL_ZOOM_MAX_SCALE,
  WHEEL_ZOOM_MIN_SCALE,
  WHEEL_ZOOM_SENSITIVITY,
} from '../consts';

type WheelZoom<F extends HTMLElement, T extends HTMLElement> = {
  /** Attach to the element that receives the wheel events and clips the zoom. */
  frameRef: RefCallback<F>;
  /** Attach to the element that gets zoomed; it must be inside the frame. */
  targetRef: RefObject<T | null>;
};

/**
 * Zooms the target with the scroll wheel while the pointer is over the frame,
 * keeping the point under the pointer in place. Moving the pointer doesn't
 * move the image, and the zoom stays when the pointer leaves. Done on the DOM
 * directly, since it changes on every wheel event and React doesn't need to
 * know about it.
 *
 * The listener lives as long as the frame element does, so it follows the
 * frame if it remounts, and the zoom starts over with it.
 */
export const useWheelZoom = <
  F extends HTMLElement = HTMLElement,
  T extends HTMLElement = HTMLElement,
>(
  enabled: boolean,
): WheelZoom<F, T> => {
  const targetRef = useRef<T>(null);

  const frameRef = useCallback(
    (frame: F | null) => {
      if (!enabled || !frame) {
        return undefined;
      }

      let scale = WHEEL_ZOOM_MIN_SCALE;
      // Fractions of the frame's size, so they stay valid when it is resized.
      let offsetX = 0;
      let offsetY = 0;

      const apply = () => {
        const target = targetRef.current;

        if (!target) {
          return;
        }

        // Percentages in `translate` are relative to the target's own box,
        // which is the frame's size.
        target.style.transform =
          scale === WHEEL_ZOOM_MIN_SCALE
            ? ''
            : `translate(${offsetX * 100}%, ${offsetY * 100}%) scale(${scale})`;
      };

      const handleWheel = (event: WheelEvent) => {
        // A horizontal swipe or shift + wheel carries no zoom intent.
        if (event.deltaY === 0) {
          return;
        }

        const deltaY =
          event.deltaMode === WheelEvent.DOM_DELTA_LINE
            ? event.deltaY * WHEEL_ZOOM_LINE_HEIGHT
            : event.deltaY;
        const nextScale = Math.min(
          WHEEL_ZOOM_MAX_SCALE,
          Math.max(
            WHEEL_ZOOM_MIN_SCALE,
            scale * Math.exp(-deltaY * WHEEL_ZOOM_SENSITIVITY),
          ),
        );

        const rect = frame.getBoundingClientRect();

        // Nothing to zoom (e.g. scrolling down at the minimum scale, or no
        // layout to measure): leave the event alone, so the page keeps
        // scrolling over the image.
        if (nextScale === scale || !rect.width || !rect.height) {
          return;
        }

        // Not passive (see below), so the page doesn't scroll while zooming.
        event.preventDefault();

        const pointerX = (event.clientX - rect.left) / rect.width;
        const pointerY = (event.clientY - rect.top) / rect.height;
        const ratio = nextScale / scale;

        // Keeps the point under the pointer fixed. The offset is clamped so the
        // target's box always covers the frame; that is the box, not the
        // picture, so with `object-fit: contain` the letterbox bars can still
        // be zoomed into and the edge stops sit at the box's edges.
        offsetX = pointerX - (pointerX - offsetX) * ratio;
        offsetY = pointerY - (pointerY - offsetY) * ratio;
        offsetX = Math.min(0, Math.max(1 - nextScale, offsetX));
        offsetY = Math.min(0, Math.max(1 - nextScale, offsetY));
        scale = nextScale;
        apply();
      };

      // React's `onWheel` is passive, so `preventDefault` needs a native listener.
      frame.addEventListener('wheel', handleWheel, { passive: false });

      return () => {
        frame.removeEventListener('wheel', handleWheel);
        scale = WHEEL_ZOOM_MIN_SCALE;
        offsetX = 0;
        offsetY = 0;
        apply();
      };
    },
    [enabled],
  );

  return { frameRef, targetRef };
};
