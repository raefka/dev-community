import {
  Controller,
  Post,
  Get,
  Param,
  UseGuards,
  UseInterceptors,
  UploadedFile,
  ParseIntPipe,
  HttpCode,
  HttpStatus,
  Req,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { AuthGuard } from '../users/guards/auth.guard';
import { CvService } from './cv.service';
import type { Request } from 'express';

interface AuthenticatedRequest extends Request {
  user?: { sub: number; email: string };
}

@Controller('cv')
@UseGuards(AuthGuard)
export class CvController {
  constructor(private readonly cvService: CvService) {}

  @Post('analyze')
  @HttpCode(HttpStatus.OK)
  @UseInterceptors(
    FileInterceptor('cv', {
      limits: { fileSize: 10 * 1024 * 1024 },
    }),
  )
  async analyzeCv(
    @UploadedFile() file: Express.Multer.File,
    @Req() req: AuthenticatedRequest,
  ) {
    const userId = req.user?.sub;
    return this.cvService.analyzeCv(file, userId!);
  }

  @Get('analyses')
  async getAnalyses(@Req() req: AuthenticatedRequest) {
    const userId = req.user?.sub;
    return this.cvService.getAnalysesByUser(userId!);
  }

  @Get('analyses/:id')
  async getAnalysis(
    @Param('id', ParseIntPipe) id: number,
    @Req() req: AuthenticatedRequest,
  ) {
    const userId = req.user?.sub;
    return this.cvService.getAnalysisById(id, userId!);
  }
}
