import { SessionStatus, SessionType } from '@/api/generated/model';
import { CancelIcon } from '@/assets/icons/cancel-icon';
import { DeleteIcon } from '@/assets/icons/delete-icon';

import type {
  ColumnFilter,
  InfoVariationConfig,
  SessionAction,
  SessionActionConfig,
  SessionColumnId,
  SessionSearchField,
} from './types';

// Keep in sync with MAX_SEARCH_LENGTH in api/src/sessions/sessions.constants.ts.
export const SEARCH_MAX_LENGTH = 200;

export const SESSIONS_PATH = '/sessions';
export const RESULTS_ROUTE_PATH =
  `${SESSIONS_PATH}/$type/$sessionId/results` as const;
/** Compare view: `?ids=a,b,c` lists the evaluation sessions to show. */
export const EVALUATION_RESULTS_ROUTE_PATH =
  `${SESSIONS_PATH}/${SessionType.evaluation}/results` as const;
export const getResultsPath = (type: SessionType, id: string) =>
  `${SESSIONS_PATH}/${type}/${id}/results`;

export const TAG_FONT_SIZE = '1rem';

export const SESSION_STATUSES = Object.values(SessionStatus);

export const SESSION_STATUS_LABELS: Record<SessionStatus, string> = {
  STARTED: 'Started',
  RUNNING: 'Running',
  COMPLETED: 'Completed',
  FAILED: 'Failed',
  CANCELED: 'Canceled',
};

export const SESSION_STATUS_COLORS: Record<
  SessionStatus,
  'default' | 'info' | 'primary' | 'success' | 'error' | 'warning'
> = {
  STARTED: 'info',
  RUNNING: 'primary',
  COMPLETED: 'success',
  FAILED: 'error',
  CANCELED: 'warning',
};

// Sessions in these statuses are done and can be deleted; the rest can only be canceled.
export const FINISHED_SESSION_STATUSES: ReadonlySet<SessionStatus> = new Set([
  SessionStatus.COMPLETED,
  SessionStatus.FAILED,
  SessionStatus.CANCELED,
]);

export const SESSION_ACTIONS: Record<SessionAction, SessionActionConfig> = {
  delete: {
    label: 'Delete',
    icon: DeleteIcon,
    title: 'Delete session?',
    getDescription: (id) => `Session ${id} will be permanently deleted.`,
    successMessage: 'Session deleted',
    shouldDelete: true,
  },
  cancel: {
    label: 'Cancel',
    icon: CancelIcon,
    title: 'Cancel session?',
    getDescription: (id) => `Session ${id} will be canceled.`,
    successMessage: 'Session canceled',
    shouldDelete: false,
  },
};

export const SEARCH_FIELDS = [
  'session_id',
  'session_owner',
] as const satisfies readonly SessionSearchField[];

export const SESSION_COLUMNS = [
  { id: 'id', label: 'ID' },
  { id: 'type', label: 'Type' },
  { id: 'owner', label: 'Owner' },
  { id: 'variationaFile', label: 'Variationa' },
  { id: 'variationbFile', label: 'Variationb' },
  { id: 'createdAt', label: 'Created' },
  { id: 'updatedAt', label: 'Last update' },
  { id: 'progress', label: 'Progress' },
  { id: 'status', label: 'Status' },
  { id: 'results', label: 'Results' },
  { id: 'options', label: '' },
] as const;

export const COLUMN_FILTERS: Partial<Record<SessionColumnId, ColumnFilter>> = {
  id: { kind: 'text', field: 'session_id' },
  type: { kind: 'type' },
  owner: { kind: 'text', field: 'session_owner' },
  status: { kind: 'status' },
};

/** Image names in the sessions table, shown as `{sessionId} - {name}`. */
export const SESSION_IMAGE_NAMES = {
  variationa: 'variationa',
  variationb: 'variationb',
} as const;

/** Shown in place of an image the session doesn't have. */
export const NO_IMAGE_LABEL = '—';

export const INFO_FILTER_VARIATIONS: readonly InfoVariationConfig[] = [
  { label: 'Variationa', field: 'variationa_detailsu_info' },
  { label: 'Variationb', field: 'variationb_detailsu_info' },
];
