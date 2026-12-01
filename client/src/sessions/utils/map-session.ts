import type { Session } from '../types';
import {
  getSessionType,
  isTrainingSession,
  type SessionDetailsDto,
} from './get-session-type';

// Matches a trailing timezone designator: "Z" or an offset like "+02:00".
const TIMEZONE_DESIGNATOR = /(Z|[+-]\d{2}(:?\d{2})?)$/i;

// Parses a server timestamp as a UTC instant. Naive strings (no timezone
// designator) are treated as UTC; strings that carry one are honored as is.
// Formatting the Date renders it in the viewer's local timezone.
const mapDate = (iso: string): Date =>
  new Date(TIMEZONE_DESIGNATOR.test(iso) ? iso : `${iso}Z`);

const mapSession = (dto: SessionDetailsDto): Session => ({
  id: dto.session_id,
  type: getSessionType(dto),
  owner: dto.session_owner,
  variationaFileUrl: dto.variationa_file_url,
  variationbFileUrl: dto.variationb_file_url,
  createdAt: mapDate(dto.creation_time),
  updatedAt: mapDate(dto.last_update),
  progress: isTrainingSession(dto) ? dto.progress : undefined,
  status: dto.status,
});

export const mapSessions = (dtos: SessionDetailsDto[]): Session[] =>
  dtos.map(mapSession);
