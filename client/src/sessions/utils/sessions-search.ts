import { hashKey } from '@tanstack/react-query';

import type { SessionSearchValuesDto } from '@/api/generated/model';

import { DEFAULT_INFO_FIELD, SEARCH_FIELDS } from '../consts';
import type {
  InfoFilter,
  SessionSearchFilters,
  SessionsSearch,
} from '../types';
import { getActiveSearchFilters } from './get-active-search-filters';
import { getInfoSearchValues } from './get-info-search-values';

// Converts between the sessions page URL and the table's filters.

export const toSearchFilters = (search: SessionsSearch): SessionSearchFilters =>
  Object.fromEntries(
    SEARCH_FIELDS.map((field) => [field, search[field]] as const).filter(
      ([, value]) => value,
    ),
  );

export const toInfoFilter = (search: SessionsSearch): InfoFilter => ({
  field: search.infoField ?? DEFAULT_INFO_FIELD,
  property: search.infoProperty || undefined,
  text: search.infoText ?? '',
});

/** The text-typed part of the URL; blank values are left out. */
export const toTextSearch = (
  filters: SessionSearchFilters,
  info: InfoFilter,
): SessionsSearch => ({
  ...Object.fromEntries(
    SEARCH_FIELDS.map((field) => [field, filters[field] || undefined]),
  ),
  infoField: info.field,
  infoProperty: info.property || undefined,
  infoText: info.text || undefined,
});

/** Compares text filters by value, whether they came from the URL or the inputs. */
export const getTextSearchKey = (
  filters: SessionSearchFilters,
  info: InfoFilter,
) => hashKey([toTextSearch(filters, info)]);

/** What the server is asked to filter by. */
export const getSearchValues = (
  search: SessionsSearch,
): SessionSearchValuesDto => ({
  ...getActiveSearchFilters(toSearchFilters(search)),
  ...getInfoSearchValues(toInfoFilter(search)),
  ...(search.status && { status: search.status }),
});

/**
 * Changes only when the server would return different sessions, so edits
 * that leave the query as it was (e.g. a blank filter's dropdown) don't count.
 */
export const getQueryFiltersKey = (search: SessionsSearch) =>
  hashKey([getSearchValues(search), search.type]);
