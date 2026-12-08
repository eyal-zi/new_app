import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { useNavigate, useSearch } from '@tanstack/react-router';
import { useEffect, useEffectEvent, useState } from 'react';

import {
  getCountSessionsByTypeQueryOptions,
  getCountSessionsQueryOptions,
  getGroupSessionsByTypeQueryOptions,
  getGroupSessionsQueryOptions,
} from '@/api/generated/api';
import type { GroupSessionsParams } from '@/api/generated/model';
import { DEFAULT_TABLE_PAGE_SIZE } from '@/shared/constants';
import { useDebouncedValue } from '@/shared/hooks/use-debounced-value';

import { FIRST_URL_PAGE, SESSIONS_PATH, SESSIONS_ROUTE_ID } from '../consts';
import type {
  InfoFilter,
  SessionFilters,
  SessionSearchFilters,
  SessionsSearch,
} from '../types';
import { mapSessions } from '../utils/map-session';
import {
  getQueryFiltersKey,
  getSearchValues,
  getTextSearchKey,
  toInfoFilter,
  toSearchFilters,
  toTextSearch,
} from '../utils/sessions-search';
import {
  REFETCH_INTERVAL_MS,
  SEARCH_DEBOUNCE_MS,
} from './use-sessions-table.consts';

// Filtering, sorting and paging all happen on the server, so only the
// current page is ever fetched no matter how many sessions exist.
//
// The table's view lives in the URL, so it survives a reload, can be shared,
// and comes back when returning from a results page. Only the text inputs keep
// local state, so typing stays instant while the URL follows after the debounce.
export const useSessionsTable = () => {
  const search = useSearch({ from: SESSIONS_ROUTE_ID });
  const navigate = useNavigate({ from: SESSIONS_PATH });

  const requestedPage = (search.page ?? FIRST_URL_PAGE) - FIRST_URL_PAGE;
  const pageSize = search.pageSize ?? DEFAULT_TABLE_PAGE_SIZE;
  const { type, status } = search;

  // Replaces the history entry: the browser's back button leaves the page
  // rather than stepping through every filter change.
  const updateSearch = (patch: SessionsSearch) =>
    void navigate({
      search: (current) => {
        const next = { ...current, ...patch };

        // Go back to the first page when the filters the server sees change.
        return getQueryFiltersKey(next) === getQueryFiltersKey(current)
          ? next
          : { ...next, page: undefined };
      },
      replace: true,
    });

  const [searchFilters, setSearchFilters] = useState<SessionSearchFilters>(() =>
    toSearchFilters(search),
  );
  const [infoFilter, setInfoFilter] = useState<InfoFilter>(() =>
    toInfoFilter(search),
  );

  // The column text filters and the whole info filter are debounced, while the
  // type and status dropdowns apply at once. The info filter's dropdowns wait
  // with its text, so old text is never sent against a newly picked target.
  const debouncedSearch = useDebouncedValue(searchFilters, SEARCH_DEBOUNCE_MS);
  const debouncedInfo = useDebouncedValue(infoFilter, SEARCH_DEBOUNCE_MS);
  const debouncedKey = getTextSearchKey(debouncedSearch, debouncedInfo);

  const urlSearchFilters = toSearchFilters(search);
  const urlInfoFilter = toInfoFilter(search);
  const urlKey = getTextSearchKey(urlSearchFilters, urlInfoFilter);

  // The URL can change without the inputs, e.g. through the nav's Sessions
  // link. Then the inputs take its values. The debounced write below lands
  // here too, but matches what was typed, so it leaves the inputs alone.
  const [seenUrlKey, setSeenUrlKey] = useState(urlKey);

  if (seenUrlKey !== urlKey) {
    setSeenUrlKey(urlKey);

    if (urlKey !== debouncedKey) {
      setSearchFilters(urlSearchFilters);
      setInfoFilter(urlInfoFilter);
    }
  }

  // An effect event, so a URL change alone doesn't write stale input back.
  const writeTextSearch = useEffectEvent(() => {
    if (debouncedKey !== urlKey) {
      updateSearch(toTextSearch(debouncedSearch, debouncedInfo));
    }
  });

  useEffect(() => writeTextSearch(), [debouncedKey]);

  const searchValues = getSearchValues(search);

  const queryOptions = {
    placeholderData: keepPreviousData,
    refetchInterval: REFETCH_INTERVAL_MS,
  };

  // The type lives in the route, so each variant is its own endpoint.
  const countQuery = useQuery(
    type
      ? getCountSessionsByTypeQueryOptions(type, searchValues, {
          query: queryOptions,
        })
      : getCountSessionsQueryOptions(searchValues, { query: queryOptions }),
  );
  const total = countQuery.data;

  // E.g. after deleting the last row of the last page, or a stale link.
  const lastPage =
    total === undefined
      ? requestedPage
      : Math.max(0, Math.ceil(total / pageSize) - 1);
  const page = Math.min(requestedPage, lastPage);

  // Keep the URL's page in step, so a later change in the total can't bring
  // the table back to a page the user has left.
  const syncPage = useEffectEvent(() =>
    updateSearch({ page: page + FIRST_URL_PAGE }),
  );

  useEffect(() => {
    if (page !== requestedPage) {
      syncPage();
    }
  }, [page, requestedPage]);

  const params: GroupSessionsParams = {
    first_session_index: page * pageSize,
    number_of_sessions: pageSize,
  };
  const groupOptions = { ...queryOptions, select: mapSessions };
  const query = useQuery(
    type
      ? getGroupSessionsByTypeQueryOptions(type, searchValues, params, {
          query: groupOptions,
        })
      : getGroupSessionsQueryOptions(searchValues, params, {
          query: groupOptions,
        }),
  );

  const changeFilters = (patch: SessionFilters) => {
    const { type: nextType, status: nextStatus, ...text } = patch;

    if ('type' in patch || 'status' in patch) {
      updateSearch({
        ...('type' in patch && { type: nextType }),
        ...('status' in patch && { status: nextStatus }),
      });
    }

    if (Object.keys(text).length) {
      setSearchFilters((current) => ({ ...current, ...text }));
    }
  };

  const setPage = (next: number) =>
    updateSearch({ page: next + FIRST_URL_PAGE });

  const changePageSize = (value: number) =>
    updateSearch({ pageSize: value, page: undefined });

  const refetch = () => {
    void query.refetch();
    void countQuery.refetch();
  };

  return {
    sessions: query.data,
    total,
    isPending: query.isPending || countQuery.isPending,
    // A failed background refetch keeps its data, so the table stays up.
    isError:
      (query.isError && !query.data) ||
      (countQuery.isError && total === undefined),
    isRefetchError: query.isRefetchError || countQuery.isRefetchError,
    dataUpdatedAt: query.dataUpdatedAt,
    page,
    pageSize,
    filters: { ...searchFilters, type, status },
    infoFilter,
    setInfoFilter,
    refetch,
    setPage,
    changeFilters,
    changePageSize,
  };
};
