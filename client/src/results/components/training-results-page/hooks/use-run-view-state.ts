import { useCallback, useState } from 'react';

const toggleId = (
  ids: ReadonlySet<string>,
  id: string,
): ReadonlySet<string> => {
  const next = new Set(ids);

  if (!next.delete(id)) {
    next.add(id);
  }

  return next;
};

/**
 * Which runs are expanded and which show all of their images. Kept above the
 * runs because the list only renders the ones near the viewport: a run that
 * scrolls out of range unmounts and would otherwise forget its state.
 */
export const useRunViewState = () => {
  const [expandedIds, setExpandedIds] = useState<ReadonlySet<string>>(
    () => new Set(),
  );
  const [showAllIds, setShowAllIds] = useState<ReadonlySet<string>>(
    () => new Set(),
  );

  const toggleExpanded = useCallback(
    (id: string) => setExpandedIds((current) => toggleId(current, id)),
    [],
  );
  const toggleShowAll = useCallback(
    (id: string) => setShowAllIds((current) => toggleId(current, id)),
    [],
  );

  return { expandedIds, showAllIds, toggleExpanded, toggleShowAll };
};
