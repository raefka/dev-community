import { Module } from '@nestjs/common';
import { AiService } from './services/ai.service';
import { CvAgent } from './agent/cv.agent';

@Module({
  providers: [AiService, CvAgent],
  exports: [AiService, CvAgent],
})
export class AiModule {}
