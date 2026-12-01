import { randomUUID } from 'node:crypto';

import {
  ConflictException,
  Injectable,
  Logger,
  NotFoundException,
} from '@nestjs/common';

import { toNaiveUtc } from '../common/naive-utc.js';
import { IMAGE_TYPES } from '../files/files.constants.js';
import { FilesService, type UploadedImage } from '../files/files.service.js';
import {
  ACTIVE_STATUSES,
  CANCELED_LOGS,
  CANCELED_STATUS,
  INITIAL_PROGRESS,
  MAX_PROGRESS,
  MAX_PROGRESS_PERCENT,
  MOCK_PROCESSING_DELAY_MS,
  S8_TRAINING_LINK_BASE_URL,
  SESSION_INFO_FILTERS,
  SESSION_TYPES,
  UPLOAD_FIELDS,
} from './sessions.constants.js';
import type {
  CreatedSessionDto,
  CreatedTrainingSessionDto,
  CreateEvaluationSessionBodyDto,
  CreateInferenceSessionBodyDto,
  CreateTrainingSessionBodyDto,
  GroupSessionsQueryDto,
  SessionDetailsDto,
  SessionDto,
  SessionFilterSchemaDto,
  SessionSearchValuesDto,
} from './sessions.dto.js';
import { buildMockResults } from './sessions.mock.js';
import { SessionsRepository } from './sessions.repository.js';
import type { sessions } from './sessions.schema.js';

type SessionTypeValue = (typeof SESSION_TYPES)[number];

type SessionRow = typeof sessions.$inferSelect;

const ANY_IMAGE = IMAGE_TYPES;
const JPEG_ONLY = ['jpeg'] as const;
const JPEG_OR_PNG = ['jpeg', 'png'] as const;

// Rows and stored recommendations hold lowercase statuses.
const toApiStatus = (status: string) =>
  status.toUpperCase() as SessionDto['status'];

// Rows hold progress as a fraction.
const toApiProgress = (progress: number) =>
  (progress / MAX_PROGRESS) * MAX_PROGRESS_PERCENT;

const toCreatedSessionDto = (item: SessionRow): CreatedSessionDto => ({
  session_id: item.id,
  status: toApiStatus(item.status),
  logs: item.logs,
});

const toSessionDto = (item: SessionRow): SessionDto => ({
  session_id: item.id,
  session_owner: item.owner,
  variationa_file_url: item.variationaFileUrl,
  variationb_file_url: item.variationbFileUrl,
  creation_time: toNaiveUtc(item.createdAt),
  last_update: toNaiveUtc(item.updatedAt),
  progress: item.progress === null ? null : toApiProgress(item.progress),
  status: toApiStatus(item.status),
  notes: item.notes,
  logs: item.logs,
  variationa_detailsu_info: item.variationaDetailsuInfo,
  variationb_detailsu_info: item.variationbDetailsuInfo,
});

const toSessionDetailsDto = (item: SessionRow): SessionDetailsDto => {
  const base = toSessionDto(item);

  switch (item.type) {
    case 'inference':
      return {
        ...base,
        recommendations: (item.recommendations ?? []).map((recommendation) => ({
          ...recommendation,
          status: toApiStatus(recommendation.status),
        })),
        statistics: item.statistics ?? [],
      };
    case 'training':
      return {
        ...base,
        training_type: item.trainingType,
        s8_link: item.s8Link ?? '',
      };
    default:
      return {
        ...base,
        evaluated_image_url: item.evaluatedImageUrl,
      };
  }
};

@Injectable()
export class SessionsService {
  private readonly logger = new Logger(SessionsService.name);

  constructor(
    private readonly sessions: SessionsRepository,
    private readonly files: FilesService,
  ) {}

  // The images are already on disk by now; don't leave them orphaned if the
  // session row can't be written.
  private async createOrCleanUp(
    urls: (string | undefined)[],
    values: typeof sessions.$inferInsert,
  ) {
    try {
      return await this.sessions.create(values);
    } catch (error) {
      await this.files.deleteByUrls(urls.filter((url) => url !== undefined));
      throw error;
    }
  }

  // Stand-in for a real worker: completes the session with mock results after
  // a delay, unless it was canceled in the meantime. The timer lives in
  // memory, so a session still running when the API restarts stays running.
  // That is acceptable for a mock; real workers replace this.
  private scheduleMockCompletion(session: SessionRow) {
    const type = session.type as SessionTypeValue;
    const timer = setTimeout(() => {
      this.sessions
        .updateIfStatus(
          type,
          session.id,
          ACTIVE_STATUSES,
          buildMockResults(type, session.id, session.statistics),
        )
        .catch((error: unknown) =>
          this.logger.error(
            `Mock completion of session ${session.id} failed`,
            error instanceof Error ? error.stack : String(error),
          ),
        );
    }, MOCK_PROCESSING_DELAY_MS);

    timer.unref();
  }

  async createInference(
    body: CreateInferenceSessionBodyDto,
    variationa: UploadedImage | undefined,
    variationb: UploadedImage | undefined,
  ): Promise<CreatedSessionDto> {
    const [variationaFileUrl, variationbFileUrl] = await this.files.saveImages([
      {
        field: UPLOAD_FIELDS.VARIATION_A,
        file: variationa,
        allowed: ANY_IMAGE,
      },
      {
        field: UPLOAD_FIELDS.VARIATION_B,
        file: variationb,
        allowed: ANY_IMAGE,
      },
    ]);
    const created = await this.createOrCleanUp(
      [variationaFileUrl, variationbFileUrl],
      {
        type: 'inference',
        owner: body.session_owner,
        variationaFileUrl: variationaFileUrl as string,
        variationbFileUrl: variationbFileUrl as string,
        progress: INITIAL_PROGRESS,
        statistics: body.statistics,
      },
    );

    this.scheduleMockCompletion(created);

    return toCreatedSessionDto(created);
  }

  async createTraining(
    body: CreateTrainingSessionBodyDto,
    variationa: UploadedImage | undefined,
    variationb: UploadedImage | undefined,
  ): Promise<CreatedTrainingSessionDto> {
    const [variationaFileUrl, variationbFileUrl] = await this.files.saveImages([
      {
        field: UPLOAD_FIELDS.VARIATION_A,
        file: variationa,
        allowed: JPEG_ONLY,
      },
      {
        field: UPLOAD_FIELDS.VARIATION_B,
        file: variationb,
        allowed: ANY_IMAGE,
      },
    ]);
    const id = randomUUID();
    const created = await this.createOrCleanUp(
      [variationaFileUrl, variationbFileUrl],
      {
        id,
        type: 'training',
        owner: body.session_owner,
        variationaFileUrl: variationaFileUrl as string,
        variationbFileUrl: variationbFileUrl as string,
        progress: INITIAL_PROGRESS,
        trainingType: body.training_type ?? null,
        s8Link: `${S8_TRAINING_LINK_BASE_URL}/${id}`,
      },
    );

    this.scheduleMockCompletion(created);

    return {
      ...toCreatedSessionDto(created),
      progress: toApiProgress(created.progress ?? INITIAL_PROGRESS),
      s8_link: created.s8Link ?? '',
    };
  }

  async createEvaluation(
    body: CreateEvaluationSessionBodyDto,
    variationa: UploadedImage | undefined,
  ): Promise<CreatedSessionDto> {
    const [variationaFileUrl] = await this.files.saveImages([
      {
        field: UPLOAD_FIELDS.VARIATION_A,
        file: variationa,
        allowed: JPEG_OR_PNG,
      },
    ]);
    const created = await this.createOrCleanUp([variationaFileUrl], {
      type: 'evaluation',
      owner: body.session_owner,
      variationaFileUrl: variationaFileUrl as string,
      // Evaluation sessions have a single image; the column is not nullable.
      variationbFileUrl: '',
      progress: INITIAL_PROGRESS,
    });

    this.scheduleMockCompletion(created);

    return toCreatedSessionDto(created);
  }

  async group(
    query: GroupSessionsQueryDto,
    searchValues?: SessionSearchValuesDto,
    type?: SessionTypeValue,
  ): Promise<SessionDetailsDto[]> {
    const items = await this.sessions.group(query, searchValues, type);
    return items.map(toSessionDetailsDto);
  }

  async get(type: SessionTypeValue, id: string): Promise<SessionDetailsDto> {
    const item = await this.sessions.findOne(type, id);

    if (!item) {
      throw new NotFoundException();
    }

    return toSessionDetailsDto(item);
  }

  getFilterSchema(): SessionFilterSchemaDto[] {
    return SESSION_INFO_FILTERS.map((filter) => ({ ...filter }));
  }

  count(searchValues?: SessionSearchValuesDto, type?: SessionTypeValue) {
    return this.sessions.count(searchValues, type);
  }

  // `shouldDelete` removes the row; otherwise the session stays in the db,
  // marked as canceled (only possible while it is still active).
  async delete(type: SessionTypeValue, id: string, shouldDelete: boolean) {
    if (shouldDelete) {
      if (!(await this.sessions.delete(type, id))) {
        throw new NotFoundException();
      }

      return;
    }

    const canceled = await this.sessions.updateIfStatus(
      type,
      id,
      ACTIVE_STATUSES,
      { status: CANCELED_STATUS, logs: CANCELED_LOGS },
    );

    if (canceled) {
      return;
    }

    const existing = await this.sessions.findOne(type, id);

    if (!existing) {
      throw new NotFoundException();
    }

    // Canceling twice is fine; canceling a session that ended otherwise isn't.
    if (existing.status !== CANCELED_STATUS) {
      throw new ConflictException(`Session is already ${existing.status}`);
    }
  }
}
