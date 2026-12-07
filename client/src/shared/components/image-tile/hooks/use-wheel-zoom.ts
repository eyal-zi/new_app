import { type RefCallback, type RefObject, useCallback, useRef } from 'react';

import {
  DRAG_CLICK_TOLERANCE,
  DRAGGING_ATTRIBUTE,
  WHEEL_ZOOM_LINE_HEIGHT,
  WHEEL_ZOOM_MAX_SCALE,
  WHEEL_ZOOM_MIN_SCALE,
  WHEEL_ZOOM_SENSITIVITY,
  ZOOMED_ATTRIBUTE,
} from '../consts';

type WheelZoom<F extends HTMLElement, T extends HTMLElement> = {
  /** Attach to the element that receives the wheel events and clips the zoom. */
  frameRef: RefCallback<F>;
  /** Attach to the element that gets zoomed; it must be inside the frame. */
  targetRef: RefObject<T | null>;
};

type Drag = {
  pointerId: number;
  /** Where the pointer went down, to tell a drag from a click. */
  originX: number;
  originY: number;
  /** Where the current stretch of the drag started; moved by `anchorDrag`. */
  startX: number;
  startY: number;
  startOffsetX: number;
  startOffsetY: number;
};

/**
 * Keeps the target's box covering the frame. That is the box, not the
 * picture, so with `object-fit: contain` the letterbox bars can still be
 * zoomed into and the edge stops sit at the box's edges.
 */
const clampOffset = (offset: number, scale: number) =>
  Math.min(0, Math.max(1 - scale, offset));

/**
 * Zooms the target with the scroll wheel while the pointer is over the frame,
 * keeping the point under the pointer in place. While zoomed in, dragging
 * pans the target and double-clicking resets the zoom. Pointer clicks on a
 * zoomed target, and the click that ends a drag, are swallowed, so a
 * clickable ancestor (e.g. a tile that opens a lightbox) only reacts to
 * clicks on the unzoomed target, or from the keyboard. Moving the pointer
 * alone doesn't move the image, and the zoom stays when the pointer leaves.
 * Done on the DOM directly, since it changes on every wheel and pointer event
 * and React doesn't need to know about it.
 *
 * The listeners live as long as the frame element does, so they follow the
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
      let drag: Drag | null = null;
      // Whether the image was manipulated since the pointer last went down;
      // if so, the click that follows is not a click.
      let dragged = false;

      const endDrag = () => {
        drag = null;
        frame.toggleAttribute(DRAGGING_ATTRIBUTE, false);
      };

      const apply = () => {
        const target = targetRef.current;
        const zoomed = scale !== WHEEL_ZOOM_MIN_SCALE;

        frame.toggleAttribute(ZOOMED_ATTRIBUTE, zoomed);

        // Zoomed all the way out mid-drag: there is nothing left to pan.
        if (!zoomed && drag) {
          if (frame.hasPointerCapture(drag.pointerId)) {
            frame.releasePointerCapture(drag.pointerId);
          }

          endDrag();
        }

        if (!target) {
          return;
        }

        // The browser's own image drag would hijack panning a zoomed image;
        // unzoomed, it is left to the browser.
        if (zoomed) {
          target.setAttribute('draggable', 'false');
        } else {
          target.removeAttribute('draggable');
        }

        // Percentages in `translate` are relative to the target's own box,
        // which is the frame's size.
        target.style.transform = zoomed
          ? `translate(${offsetX * 100}%, ${offsetY * 100}%) scale(${scale})`
          : '';
      };

      // Restarts the drag from where the pointer is now, so a zoom in the
      // middle of a drag doesn't make the image jump. Zooming while pressed
      // counts as manipulating the image, so the release isn't a click.
      const anchorDrag = (clientX: number, clientY: number) => {
        if (drag) {
          dragged = true;
          drag = {
            ...drag,
            startX: clientX,
            startY: clientY,
            startOffsetX: offsetX,
            startOffsetY: offsetY,
          };
        }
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

        // Keeps the point under the pointer fixed.
        offsetX = clampOffset(
          pointerX - (pointerX - offsetX) * ratio,
          nextScale,
        );
        offsetY = clampOffset(
          pointerY - (pointerY - offsetY) * ratio,
          nextScale,
        );
        scale = nextScale;
        anchorDrag(event.clientX, event.clientY);
        apply();
      };

      const handlePointerDown = (event: PointerEvent) => {
        // Every press starts out as a potential click.
        dragged = false;

        // Only a zoomed image has anywhere to move; only the primary button
        // drags.
        if (scale === WHEEL_ZOOM_MIN_SCALE || drag || event.button !== 0) {
          return;
        }

        // Cancels the compatibility mouse events (`mousedown` etc.), so
        // pressing to drag doesn't start a clickable ancestor's ripple. Text
        // selection is stopped by `user-select: none` on the zoomed frame.
        event.preventDefault();
        // Keeps the drag going when the pointer leaves the frame.
        frame.setPointerCapture(event.pointerId);
        frame.toggleAttribute(DRAGGING_ATTRIBUTE, true);
        drag = {
          pointerId: event.pointerId,
          originX: event.clientX,
          originY: event.clientY,
          startX: event.clientX,
          startY: event.clientY,
          startOffsetX: offsetX,
          startOffsetY: offsetY,
        };
      };

      const handlePointerMove = (event: PointerEvent) => {
        if (!drag || event.pointerId !== drag.pointerId) {
          return;
        }

        if (
          Math.hypot(
            event.clientX - drag.originX,
            event.clientY - drag.originY,
          ) > DRAG_CLICK_TOLERANCE
        ) {
          dragged = true;
        }

        const rect = frame.getBoundingClientRect();

        if (!rect.width || !rect.height) {
          return;
        }

        offsetX = clampOffset(
          drag.startOffsetX + (event.clientX - drag.startX) / rect.width,
          scale,
        );
        offsetY = clampOffset(
          drag.startOffsetY + (event.clientY - drag.startY) / rect.height,
          scale,
        );
        apply();
      };

      const handlePointerEnd = (event: PointerEvent) => {
        if (drag?.pointerId === event.pointerId) {
          endDrag();
        }
      };

      // Swallows pointer clicks that end a drag or land on a zoomed image, so
      // the clicks of a double click (which resets the zoom) don't also
      // activate the frame's clickable ancestor. Registered for the capture
      // phase, and React listens at the root, so stopping it here keeps it
      // from reaching any `onClick` above the frame. Keyboard clicks
      // (`detail` 0) never come from the pointer, so they always go through.
      const handleClick = (event: MouseEvent) => {
        if (
          event.detail === 0 ||
          (!dragged && scale === WHEEL_ZOOM_MIN_SCALE)
        ) {
          return;
        }

        dragged = false;
        event.stopPropagation();
        event.preventDefault();
      };

      const reset = () => {
        scale = WHEEL_ZOOM_MIN_SCALE;
        offsetX = 0;
        offsetY = 0;
        apply();
      };

      const handleDoubleClick = (event: MouseEvent) => {
        if (scale === WHEEL_ZOOM_MIN_SCALE) {
          return;
        }

        event.preventDefault();
        reset();
      };

      // React's `onWheel` is passive, so `preventDefault` needs a native listener.
      frame.addEventListener('wheel', handleWheel, { passive: false });
      frame.addEventListener('pointerdown', handlePointerDown);
      frame.addEventListener('pointermove', handlePointerMove);
      frame.addEventListener('pointerup', handlePointerEnd);
      frame.addEventListener('pointercancel', handlePointerEnd);
      frame.addEventListener('lostpointercapture', handlePointerEnd);
      frame.addEventListener('click', handleClick, { capture: true });
      frame.addEventListener('dblclick', handleDoubleClick);

      return () => {
        frame.removeEventListener('wheel', handleWheel);
        frame.removeEventListener('pointerdown', handlePointerDown);
        frame.removeEventListener('pointermove', handlePointerMove);
        frame.removeEventListener('pointerup', handlePointerEnd);
        frame.removeEventListener('pointercancel', handlePointerEnd);
        frame.removeEventListener('lostpointercapture', handlePointerEnd);
        frame.removeEventListener('click', handleClick, { capture: true });
        frame.removeEventListener('dblclick', handleDoubleClick);
        // Back to unzoomed; `apply` also ends any drag in progress.
        reset();
      };
    },
    [enabled],
  );

  return { frameRef, targetRef };
};
