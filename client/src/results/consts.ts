import { SessionStatus } from '@/api/generated/model';

/** Terminal statuses that produce no results. */
export const FAILED_STATUSES: readonly SessionStatus[] = [
  SessionStatus.FAILED,
  SessionStatus.CANCELED,
];

/** Result fields shown as grid rows; titled by capitalizing the field name. */
export const VARIATION_KEYS = ['variationa', 'variationb'] as const;

/** Title of the leading grid column showing each variation's source image. */
export const ORIGINAL_COLUMN_TITLE = 'Original';

/** Shape of each cell in the selection grid. */
export const SELECTABLE_IMAGE_ASPECT_RATIO = '1 / 1';

/** Search param listing the evaluation session ids to compare, comma-separated. */
export const SESSION_IDS_PARAM = 'ids';
export const SESSION_IDS_SEPARATOR = ',';

/** How often an in-progress session is re-fetched to see whether it has finished. */
export const ACTIVE_POLL_INTERVAL_MS = 3000;
export const CANCEL_SESSION_LABEL = 'Cancel session';
export const SESSION_CANCELED_MESSAGE = 'Session canceled';

export const NO_SESSIONS_MESSAGE = 'No sessions selected.';
export const LOAD_SESSION_ERROR_MESSAGE = "Couldn't load the session.";
export const getUnknownTypeMessage = (type: string) =>
  `Unknown session type "${type}".`;
export const getFailedSessionMessage = (description: string) =>
  `This session ${description}.`;
export const NO_RESULTS_MESSAGE = 'No results are available for this session.';
export const NO_EVALUATED_IMAGE_MESSAGE =
  'The evaluated image is not available for this session.';
export const getLoadProblem = (id: string) => `Couldn't load session ${id}.`;
export const getFailedProblem = (id: string, description: string) =>
  `Session ${id} ${description}.`;
export const getNoEvaluatedImageProblem = (id: string) =>
  `Session ${id} has no evaluated image.`;
