import { Link, TableCell, TableRow } from '@mui/material';
import {
  Link as RouterLink,
  type LinkProps,
  useSearch,
} from '@tanstack/react-router';

import { SessionType } from '@/api/generated/model';

import {
  FINISHED_SESSION_STATUSES,
  getResultsPath,
  NO_IMAGE_LABEL,
  SESSION_IMAGE_NAMES,
  SESSIONS_ROUTE_ID,
} from '../consts';
import type {
  ImageOpener,
  Session,
  SessionAction,
  SessionActionHandler,
} from '../types';
import { formatDateTime } from '../utils/format';
import { ProgressCell } from './progress-cell';
import { RowOptions } from './row-options';
import { SessionImage } from './session-image';
import { IdText } from './session-row.styles';
import { StatusTag } from './status-tag';
import { TypeTag } from './type-tag';

export const SessionRow = ({
  session,
  onAction,
  onOpenImage,
}: {
  session: Session;
  onAction: SessionActionHandler;
  onOpenImage: ImageOpener;
}) => {
  const actions: SessionAction[] = FINISHED_SESSION_STATUSES.has(session.status)
    ? ['delete']
    : ['cancel'];
  const requestAction = (action: SessionAction) => onAction(session, action);
  // Kept in history state, not the URL, so the results page can lead back to
  // this exact view and the results link stays clean to share.
  const sessionsSearch = useSearch({ from: SESSIONS_ROUTE_ID });

  return (
    <TableRow hover>
      <TableCell>
        <IdText title={session.id}>{session.id}</IdText>
      </TableCell>
      <TableCell>
        <TypeTag type={session.type} />
      </TableCell>
      <TableCell>{session.owner}</TableCell>
      <TableCell>
        <SessionImage
          src={session.variationaFileUrl}
          alt={`${session.id} - ${SESSION_IMAGE_NAMES.variationa}`}
          onOpen={onOpenImage}
        />
      </TableCell>
      <TableCell>
        {/* Evaluation sessions have a single image; the API sends an empty variationb image. */}
        {session.type === SessionType.evaluation ? (
          NO_IMAGE_LABEL
        ) : (
          <SessionImage
            src={session.variationbFileUrl}
            alt={`${session.id} - ${SESSION_IMAGE_NAMES.variationb}`}
            onOpen={onOpenImage}
          />
        )}
      </TableCell>
      <TableCell>{formatDateTime(session.createdAt)}</TableCell>
      <TableCell>{formatDateTime(session.updatedAt)}</TableCell>
      <TableCell>
        <ProgressCell value={session.progress} />
      </TableCell>
      <TableCell>
        <StatusTag status={session.status} />
      </TableCell>
      <TableCell>
        <Link
          component={RouterLink}
          to={getResultsPath(session.type, session.id) as LinkProps['to']}
          state={{ sessionsSearch }}
        >
          Results
        </Link>
      </TableCell>
      <TableCell align="right">
        <RowOptions
          sessionId={session.id}
          actions={actions}
          onSelect={requestAction}
        />
      </TableCell>
    </TableRow>
  );
};
