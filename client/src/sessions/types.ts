import type { SvgIconProps } from '@mui/material';
import type { ComponentType } from 'react';

import type {
  SessionSearchValuesDto,
  SessionStatus,
  SessionType,
} from '@/api/generated/model';

import type { SESSION_COLUMNS } from './consts';

// The server speaks snake_case; the client works with camelCase.
export interface Session {
  id: string;
  type: SessionType;
  owner: string;
  variationaFileUrl: string;
  variationbFileUrl: string;
  createdAt: Date;
  updatedAt: Date;
  /** Only training sessions have it. In percents, from 0 to 100. */
  progress?: number | null;
  status: SessionStatus;
}

// What the row's options menu asks the page to do with a session.
export type SessionAction = 'delete' | 'cancel';

// How an action shows in the row menu (label, icon) and its confirmation dialog.
export interface SessionActionConfig {
  label: string;
  icon: ComponentType<SvgIconProps>;
  title: string;
  getDescription: (id: string) => string;
  successMessage: string;
  shouldDelete: boolean;
}

export interface ViewedImage {
  src: string;
  alt: string;
}

export type ImageOpener = (image: ViewedImage) => void;

export type SessionActionHandler = (
  session: Session,
  action: SessionAction,
) => void;

// The search fields that hold variation info filters, set from the info filter bar.
export type InfoSearchField = keyof Pick<
  SessionSearchValuesDto,
  'variationa_detailsu_info' | 'variationb_detailsu_info'
>;

// Status has its own dropdown and the info fields have their own bar, so none
// of them is a free-text column search field.
export type SessionSearchField = Exclude<
  keyof SessionSearchValuesDto,
  'status' | InfoSearchField
>;

export type SessionSearchFilters = Partial<Record<SessionSearchField, string>>;

export interface SessionFilters extends SessionSearchFilters {
  type?: SessionType;
  status?: SessionStatus;
}

// A variation the info filter bar can target.
export interface InfoVariationConfig {
  label: string;
  field: InfoSearchField;
}

// One property of one variation's info to filter the sessions by.
export interface InfoFilter {
  field: InfoSearchField;
  // Unset until the user picks one; the bar then shows the first property.
  property?: string;
  text: string;
}

// The table's view, kept in the sessions page URL so it survives a reload, can
// be shared, and is restored when coming back from a results page. Text
// filters hold what was typed (after the debounce), not the trimmed value.
export interface SessionsSearch extends SessionSearchFilters {
  /** 1-based, as people read it. */
  page?: number;
  pageSize?: number;
  type?: SessionType;
  status?: SessionStatus;
  infoField?: InfoSearchField;
  infoProperty?: string;
  infoText?: string;
}

export type SessionColumnId = (typeof SESSION_COLUMNS)[number]['id'];

// Which columns have a filter input in the row under the header.
export type ColumnFilter =
  | { kind: 'text'; field: SessionSearchField }
  | { kind: 'type' }
  | { kind: 'status' };
