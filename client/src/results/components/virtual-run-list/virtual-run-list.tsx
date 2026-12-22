import { useVirtualizer } from '@tanstack/react-virtual';
import { type ReactNode, useLayoutEffect, useRef, useState } from 'react';

import type { RunImagesDto } from '@/api/generated/model';
import { getScrollParent } from '@/shared/utils/get-scroll-parent';

import { ESTIMATED_RUN_HEIGHT, RUN_LIST_OVERSCAN } from './consts';
import { RunListItem, RunListRoot } from './virtual-run-list.styles';

const getRunKey = (runs: readonly RunImagesDto[]) => (index: number) =>
  runs[index]?.run_id ?? index;

type VirtualRunListProps = {
  runs: readonly RunImagesDto[];
  renderRun: (run: RunImagesDto) => ReactNode;
};

/**
 * Renders only the runs near the viewport. The list doesn't scroll itself: it
 * follows the nearest scrolling ancestor (the page), so runs can have any
 * height, which is measured as they expand and collapse.
 */
export const VirtualRunList = ({ runs, renderRun }: VirtualRunListProps) => {
  const listRef = useRef<HTMLDivElement>(null);
  const scrollElementRef = useRef<HTMLElement | null>(null);
  // Distance from the top of the scrolled content to the top of the list.
  const [scrollMargin, setScrollMargin] = useState(0);

  const getScrollElement = () => {
    if (!scrollElementRef.current && listRef.current) {
      scrollElementRef.current = getScrollParent(listRef.current);
    }

    return scrollElementRef.current;
  };

  const virtualizer = useVirtualizer({
    count: runs.length,
    getScrollElement,
    estimateSize: () => ESTIMATED_RUN_HEIGHT,
    getItemKey: getRunKey(runs),
    overscan: RUN_LIST_OVERSCAN,
    scrollMargin,
  });

  // Content above the list (header, subtitle) can change height, so this is
  // re-measured on every render; it settles when the margin stops changing.
  useLayoutEffect(() => {
    const list = listRef.current;
    const scrollElement = getScrollElement();

    if (!list || !scrollElement) {
      return;
    }

    setScrollMargin(
      Math.round(
        list.getBoundingClientRect().top -
          scrollElement.getBoundingClientRect().top +
          scrollElement.scrollTop,
      ),
    );
  });

  return (
    <RunListRoot
      ref={listRef}
      role="list"
      style={{ height: virtualizer.getTotalSize() }}
    >
      {virtualizer.getVirtualItems().map((virtualRun) => {
        const run = runs[virtualRun.index];

        return (
          run && (
            <RunListItem
              key={virtualRun.key}
              ref={virtualizer.measureElement}
              data-index={virtualRun.index}
              role="listitem"
              aria-setsize={runs.length}
              aria-posinset={virtualRun.index + 1}
              style={{
                transform: `translateY(${virtualRun.start - scrollMargin}px)`,
              }}
            >
              {renderRun(run)}
            </RunListItem>
          )
        );
      })}
    </RunListRoot>
  );
};
