import { Injectable, Logger } from '@nestjs/common';
import { HumanMessage, SystemMessage } from '@langchain/core/messages';
import { ChatGoogleGenerativeAI } from '@langchain/google-genai';
import { AiService } from '../services/ai.service';
import {
  CvAnalysisSchema,
  type CvAnalysis,
} from '../schemas/cv-analysis.schema';
import {
  CV_ANALYSIS_SYSTEM_PROMPT,
  CV_ANALYSIS_USER_TEMPLATE,
} from './cv.agent.prompt';

const MAX_CHUNK_CHARS = 30000;

@Injectable()
export class CvAgent {
  private readonly logger = new Logger(CvAgent.name);

  constructor(private readonly aiService: AiService) {}

  async analyzeCv(cvText: string): Promise<CvAnalysis> {
    const startTime = Date.now();

    this.logger.log('Starting CV analysis');

    try {
      const chatModel = this.aiService.getChatModel() as ChatGoogleGenerativeAI;
      const structuredModel = chatModel.withStructuredOutput(CvAnalysisSchema);

      const chunks = this.splitText(cvText, MAX_CHUNK_CHARS);
      let analysis: CvAnalysis;

      if (chunks.length === 1) {
        analysis = await this.analyzeChunk(structuredModel, chunks[0]);
      } else {
        this.logger.log(`CV split into ${chunks.length} chunks for analysis`);
        analysis = await this.analyzeLargeCv(structuredModel, chunks);
      }

      const elapsed = Date.now() - startTime;
      this.logger.log(`CV analysis completed in ${elapsed}ms`);

      return analysis;
    } catch (error) {
      const elapsed = Date.now() - startTime;
      this.logger.error(
        `CV analysis failed after ${elapsed}ms: ${error instanceof Error ? error.message : String(error)}`,
      );
      throw error;
    }
  }

  private async analyzeChunk(
    structuredModel: any,
    chunk: string,
  ): Promise<CvAnalysis> {
    const messages = [
      new SystemMessage(CV_ANALYSIS_SYSTEM_PROMPT),
      new HumanMessage(CV_ANALYSIS_USER_TEMPLATE(chunk)),
    ];

    const result = await structuredModel.invoke(messages);
    return result as CvAnalysis;
  }

  private async analyzeLargeCv(
    structuredModel: any,
    chunks: string[],
  ): Promise<CvAnalysis> {
    const partialAnalyses: CvAnalysis[] = [];

    for (let i = 0; i < chunks.length; i++) {
      this.logger.log(`Analyzing chunk ${i + 1}/${chunks.length}`);

      const messages = [
        new SystemMessage(
          `You are analyzing part ${i + 1} of ${chunks.length} of a CV. ` +
            'Extract all relevant information. Be thorough.',
        ),
        new HumanMessage(CV_ANALYSIS_USER_TEMPLATE(chunks[i])),
      ];

      const partial = (await structuredModel.invoke(messages)) as CvAnalysis;
      partialAnalyses.push(partial);
    }

    return this.mergePartialAnalyses(partialAnalyses);
  }

  private mergePartialAnalyses(analyses: CvAnalysis[]): CvAnalysis {
    const merged: CvAnalysis = {
      overallScore: Math.round(
        analyses.reduce((sum, a) => sum + a.overallScore, 0) / analyses.length,
      ),
      summary: analyses.map((a) => a.summary).join(' '),
      strengths: analyses.flatMap((a) => a.strengths),
      weaknesses: analyses.flatMap((a) => a.weaknesses),
      technicalSkills: [...new Set(analyses.flatMap((a) => a.technicalSkills))],
      softSkills: [...new Set(analyses.flatMap((a) => a.softSkills))],
      missingSkills: [...new Set(analyses.flatMap((a) => a.missingSkills))],
      recommendations: analyses.flatMap((a) => a.recommendations),
    };

    return merged;
  }

  private splitText(text: string, maxChars: number): string[] {
    if (text.length <= maxChars) {
      return [text];
    }

    const chunks: string[] = [];
    const paragraphs = text.split(/\n\n+/);
    let currentChunk = '';

    for (const paragraph of paragraphs) {
      if (currentChunk.length + paragraph.length + 2 > maxChars) {
        if (currentChunk) {
          chunks.push(currentChunk);
        }
        currentChunk = paragraph;
      } else {
        currentChunk = currentChunk
          ? `${currentChunk}\n\n${paragraph}`
          : paragraph;
      }
    }

    if (currentChunk) {
      chunks.push(currentChunk);
    }

    return chunks;
  }
}
