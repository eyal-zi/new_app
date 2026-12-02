import type {
  InferenceSessionDto,
  RecommendationsDto,
} from '@/api/generated/model';

import {
  ORIGINAL_COLUMN_TITLE,
  ORIGINAL_IMAGE_ID_PREFIX,
  VARIATION_KEYS,
} from '../consts';
import type { ResultSelection } from '../types';
import { capitalize } from './capitalize';
import { formatResultKey } from './format-result-key';
import { toGridCell } from './to-grid-cell';

/** Each variation's source image, shown in the "Original" column. */
const getOriginalUrl = (
  session: InferenceSessionDto,
  variation: (typeof VARIATION_KEYS)[number],
) => {
  switch (variation) {
    case 'variationa':
      return session.variationa_file_url;
    case 'variationb':
      return session.variationb_file_url;
  }
};

/**
 * A selection titled by its statistic, with an "Original" column of the
 * session's variation images, then one column per result key.
 */
const toSelection = (
  session: InferenceSessionDto,
  recommendation: RecommendationsDto,
): ResultSelection => {
  const entries = Object.entries(recommendation.results);

  return {
    id: recommendation.statistic,
    title: recommendation.statistic,
    status: 'ready',
    columnTitles: [
      ORIGINAL_COLUMN_TITLE,
      ...entries.map(([key]) => formatResultKey(key)),
    ],
    rows: VARIATION_KEYS.map((variation) => ({
      id: variation,
      title: capitalize(variation),
      cells: [
        toGridCell(
          'file',
          getOriginalUrl(session, variation),
          // The same image under every statistic, so one id for all of them.
          `${ORIGINAL_IMAGE_ID_PREFIX}:${variation}`,
        ),
        ...entries.map(([, result]) =>
          toGridCell(result.type, result[variation] ?? null),
        ),
      ],
    })),
  };
};

/** One selection per recommendation of the session. */
export const toSelections = (session: InferenceSessionDto) =>
  session.recommendations.map((recommendation) =>
    toSelection(session, recommendation),
  );
