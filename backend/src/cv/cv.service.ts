import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CvParserService } from './cv-parser.service';
import { CvAgent } from '../ai/agent/cv.agent';
import type { CvAnalysis } from '../ai/schemas/cv-analysis.schema';

@Injectable()
export class CvService {
  private readonly logger = new Logger(CvService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly parser: CvParserService,
    private readonly cvAgent: CvAgent,
  ) {}

  async analyzeCv(file: Express.Multer.File, userId: number) {
    const extractedText = await this.parser.extractText(file);

    const analysis = await this.cvAgent.analyzeCv(extractedText);

    const cv = await this.prisma.cv.create({
      data: {
        userId,
        originalFileName: file.originalname,
        mimeType: file.mimetype,
        extractedText,
      },
    });

    const cvAnalysis = await this.prisma.cvAnalysis.create({
      data: {
        cvId: cv.id,
        overallScore: analysis.overallScore,
        summary: analysis.summary,
        strengths: analysis.strengths as any,
        weaknesses: analysis.weaknesses as any,
        technicalSkills: analysis.technicalSkills as any,
        softSkills: analysis.softSkills as any,
        missingSkills: analysis.missingSkills as any,
        recommendations: analysis.recommendations as any,
      },
    });

    this.logger.log(
      `CV analysis saved: cvId=${cv.id}, analysisId=${cvAnalysis.id}, score=${analysis.overallScore}`,
    );

    return this.formatResponse(cvAnalysis);
  }

  async getAnalysesByUser(userId: number) {
    const analyses = await this.prisma.cvAnalysis.findMany({
      where: { cv: { userId } },
      include: {
        cv: { select: { id: true, originalFileName: true, createdAt: true } },
      },
      orderBy: { createdAt: 'desc' },
    });

    return analyses.map((a) => ({
      id: a.id,
      cv: a.cv,
      overallScore: a.overallScore,
      summary: a.summary,
      createdAt: a.createdAt,
    }));
  }

  async getAnalysisById(analysisId: number, userId: number) {
    const analysis = await this.prisma.cvAnalysis.findUnique({
      where: { id: analysisId },
      include: {
        cv: {
          select: {
            id: true,
            originalFileName: true,
            userId: true,
            createdAt: true,
          },
        },
      },
    });

    if (!analysis) {
      throw new NotFoundException('Analysis not found');
    }

    if (analysis.cv.userId !== userId) {
      throw new NotFoundException('Analysis not found');
    }

    return this.formatResponse(analysis);
  }

  private formatResponse(analysis: any): CvAnalysisResponse {
    return {
      id: analysis.id,
      overallScore: analysis.overallScore,
      summary: analysis.summary,
      strengths: analysis.strengths,
      weaknesses: analysis.weaknesses,
      technicalSkills: analysis.technicalSkills,
      softSkills: analysis.softSkills,
      missingSkills: analysis.missingSkills,
      recommendations: analysis.recommendations,
      createdAt: analysis.createdAt,
    };
  }
}

export interface CvAnalysisResponse {
  id: number;
  overallScore: number;
  summary: string;
  strengths: { title: string; description: string; evidence: string }[];
  weaknesses: { title: string; description: string; evidence: string }[];
  technicalSkills: string[];
  softSkills: string[];
  missingSkills: string[];
  recommendations: {
    priority: 'high' | 'medium' | 'low';
    recommendation: string;
  }[];
  createdAt: Date;
}
