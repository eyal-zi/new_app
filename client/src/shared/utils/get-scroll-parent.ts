const SCROLLABLE_OVERFLOW = /auto|scroll|overlay/;

/**
 * The nearest ancestor that scrolls vertically, or `null` when the page itself
 * does (the window).
 */
export const getScrollParent = (element: HTMLElement): HTMLElement | null => {
  let parent = element.parentElement;

  while (parent) {
    if (SCROLLABLE_OVERFLOW.test(getComputedStyle(parent).overflowY)) {
      return parent;
    }

    parent = parent.parentElement;
  }

  return null;
};
