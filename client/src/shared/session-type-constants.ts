import type { SvgIconProps } from '@mui/material';
import type { ComponentType } from 'react';

import { SessionType } from '@/api/generated/model';
import { EvaluationIcon } from '@/assets/icons/evaluation-icon';
import { InferenceIcon } from '@/assets/icons/inference-icon';
import { TrainingIcon } from '@/assets/icons/training-icon';

// Everything the app shows per session type lives here, so features read it
// from one place instead of from each other. Each map is keyed by the
// generated `SessionType`, so a new type fails to compile until it's added.

export const SESSION_TYPES = Object.values(SessionType);

export const SESSION_TYPE_LABELS: Record<SessionType, string> = {
  training: 'Training',
  inference: 'Inference',
  evaluation: 'Evaluation',
};

// Each type's signature color.
export const SESSION_TYPE_COLORS: Record<SessionType, string> = {
  training: '#8b5cf6',
  inference: '#0077ff',
  evaluation: '#ec4899',
};

// Literal paths, so the router keeps type-checking links to them.
export const SESSION_TYPE_PATHS = {
  training: `/${SessionType.training}`,
  inference: `/${SessionType.inference}`,
  evaluation: `/${SessionType.evaluation}`,
} as const satisfies Record<SessionType, `/${string}`>;

export const SESSION_TYPE_ICONS: Record<
  SessionType,
  ComponentType<SvgIconProps>
> = {
  training: TrainingIcon,
  inference: InferenceIcon,
  evaluation: EvaluationIcon,
};
