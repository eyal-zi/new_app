import { useLocation } from '@tanstack/react-router';

import type { SessionsSearch } from '@/sessions/types';

/**
 * The sessions table's view this results page was opened from, so leaving
 * returns to the same page and filters. Held in history state, so it survives
 * a reload; empty when the page was reached any other way (a shared link, a
 * new session), which leads to the table's default view.
 */
export const useSessionsReturnSearch = (): SessionsSearch =>
  useLocation({ select: ({ state }) => state.sessionsSearch }) ?? {};
