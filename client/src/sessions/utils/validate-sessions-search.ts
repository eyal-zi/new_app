import { TABLE_PAGE_SIZE_OPTIONS } from '@/shared/constants';
import { SESSION_TYPES } from '@/shared/session-type-constants';

import {
  FIRST_URL_PAGE,
  INFO_FILTER_VARIATIONS,
  SEARCH_MAX_LENGTH,
  SESSION_STATUSES,
} from '../consts';
import type { SessionsSearch } from '../types';

const INFO_FIELDS = INFO_FILTER_VARIATIONS.map(({ field }) => field);

const oneOf = <T>(values: readonly T[], raw: unknown): T | undefined =>
  values.find((value) => value === raw);

// The router parses values as JSON, so a numeric id arrives as a number.
const toText = (raw: unknown) =>
  typeof raw === 'string' || typeof raw === 'number'
    ? `${raw}`.slice(0, SEARCH_MAX_LENGTH)
    : undefined;

const toPage = (raw: unknown) =>
  typeof raw === 'number' && Number.isInteger(raw) && raw >= FIRST_URL_PAGE
    ? raw
    : undefined;

/**
 * Keeps the sessions page's search params that are well-formed and drops the
 * rest, so a hand-edited or outdated URL falls back to the defaults.
 */
export const validateSessionsSearch = (
  search: Record<string, unknown>,
): SessionsSearch => ({
  page: toPage(search.page),
  pageSize: oneOf(TABLE_PAGE_SIZE_OPTIONS, search.pageSize),
  type: oneOf(SESSION_TYPES, search.type),
  status: oneOf(SESSION_STATUSES, search.status),
  session_id: toText(search.session_id),
  session_owner: toText(search.session_owner),
  infoField: oneOf(INFO_FIELDS, search.infoField),
  infoProperty: toText(search.infoProperty),
  infoText: toText(search.infoText),
});
