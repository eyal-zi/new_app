import { Controller, Get } from '@nestjs/common';
import { ApiOkResponse, ApiOperation, ApiTags } from '@nestjs/swagger';

import { InferenceService } from './inference.service.js';

@ApiTags('inference')
@Controller('inference')
export class InferenceController {
  constructor(private readonly inference: InferenceService) {}

  @Get('statistics')
  @ApiOperation({ summary: 'List the statistics an inference can compute' })
  @ApiOkResponse({ type: String, isArray: true })
  listInferenceStatistics() {
    return this.inference.listStatistics();
  }
}
