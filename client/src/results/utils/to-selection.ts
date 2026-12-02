import type { InferenceSessionDto } from '@/api/generated/model';

import { ORIGINAL_COLUMN_TITLE, VARIATION_KEYS } from '../consts';
import type { ResultSelection } from '../types';
import { capitalize } from './capitalize';
import { formatResultKey } from './format-result-key';
import { toGridCell } from './to-grid-cell';

/** Each variation's source image, shown in the "Original" column. */
const getOriginalUrl = (
  session: InferenceSessionDto,
  variation: (typeof VARIATION_KEYS)[number],
) =>
  variation === 'variationa'
    ? session.variationa_file_url
    : session.variationb_file_url;

/**
 * One selection per recommendation: titled by its statistic, an "Original"
 * column with the session's variation images, then one column per result key.
 */
export const toSelection = (
  session: InferenceSessionDto,
  recommendation: InferenceSessionDto['recommendations'][number],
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
        toGridCell('file', getOriginalUrl(session, variation)),
        ...entries.map(([, result]) =>
          toGridCell(result.type, result[variation] ?? null),
        ),
      ],
    })),
  };
};
