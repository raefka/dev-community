import { Test, TestingModule } from '@nestjs/testing';
import { NotFoundException } from '@nestjs/common';
import { CvService } from './cv.service';
import { CvParserService } from './cv-parser.service';
import { CvAgent } from '../ai/agent/cv.agent';
import { PrismaService } from '../prisma/prisma.service';

describe('CvService', () => {
  let service: CvService;
  let prismaMock: any;
  let parserMock: any;
  let cvAgentMock: any;

  beforeEach(async () => {
    prismaMock = {
      cv: {
        create: jest.fn(),
      },
      cvAnalysis: {
        create: jest.fn(),
        findMany: jest.fn(),
        findUnique: jest.fn(),
      },
    };

    parserMock = {
      extractText: jest.fn(),
      validateFile: jest.fn(),
    };

    cvAgentMock = {
      analyzeCv: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        CvService,
        { provide: PrismaService, useValue: prismaMock },
        { provide: CvParserService, useValue: parserMock },
        { provide: CvAgent, useValue: cvAgentMock },
      ],
    }).compile();

    service = module.get<CvService>(CvService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('analyzeCv', () => {
    it('should analyze CV and persist results', async () => {
      const mockFile = {
        originalname: 'test.pdf',
        mimetype: 'application/pdf',
        size: 1024,
        buffer: Buffer.from('test'),
      } as Express.Multer.File;

      const mockAnalysis = {
        overallScore: 82,
        summary: 'Good CV',
        strengths: [{ title: 'Strong', description: 'desc', evidence: 'ev' }],
        weaknesses: [],
        technicalSkills: ['TypeScript'],
        softSkills: [],
        missingSkills: [],
        recommendations: [{ priority: 'medium', recommendation: 'Add links' }],
      };

      parserMock.extractText.mockResolvedValue('Extracted CV text');
      cvAgentMock.analyzeCv.mockResolvedValue(mockAnalysis);
      prismaMock.cv.create.mockResolvedValue({
        id: 1,
        userId: 1,
        originalFileName: 'test.pdf',
        mimeType: 'application/pdf',
        extractedText: 'Extracted CV text',
      });
      prismaMock.cvAnalysis.create.mockResolvedValue({
        id: 1,
        cvId: 1,
        ...mockAnalysis,
        strengths: mockAnalysis.strengths,
        weaknesses: mockAnalysis.weaknesses,
        technicalSkills: mockAnalysis.technicalSkills,
        softSkills: mockAnalysis.softSkills,
        missingSkills: mockAnalysis.missingSkills,
        recommendations: mockAnalysis.recommendations,
        createdAt: new Date(),
      });

      const result = await service.analyzeCv(mockFile, 1);

      expect(parserMock.extractText).toHaveBeenCalledWith(mockFile);
      expect(cvAgentMock.analyzeCv).toHaveBeenCalledWith('Extracted CV text');
      expect(prismaMock.cv.create).toHaveBeenCalled();
      expect(prismaMock.cvAnalysis.create).toHaveBeenCalled();
      expect(result.overallScore).toBe(82);
    });

    it('should propagate parser errors', async () => {
      const mockFile = {} as Express.Multer.File;
      parserMock.extractText.mockRejectedValue(new Error('Parse failed'));

      await expect(service.analyzeCv(mockFile, 1)).rejects.toThrow(
        'Parse failed',
      );
    });

    it('should propagate AI errors', async () => {
      const mockFile = {} as Express.Multer.File;
      parserMock.extractText.mockResolvedValue('text');
      cvAgentMock.analyzeCv.mockRejectedValue(new Error('Ollama unavailable'));

      await expect(service.analyzeCv(mockFile, 1)).rejects.toThrow(
        'Ollama unavailable',
      );
    });
  });

  describe('getAnalysisById', () => {
    it('should return analysis when found and owned by user', async () => {
      prismaMock.cvAnalysis.findUnique.mockResolvedValue({
        id: 1,
        cvId: 1,
        overallScore: 82,
        summary: 'Test',
        strengths: [],
        weaknesses: [],
        technicalSkills: [],
        softSkills: [],
        missingSkills: [],
        recommendations: [],
        createdAt: new Date(),
        cv: {
          id: 1,
          originalFileName: 'test.pdf',
          userId: 1,
          createdAt: new Date(),
        },
      });

      const result = await service.getAnalysisById(1, 1);
      expect(result.overallScore).toBe(82);
    });

    it('should throw NotFoundException when analysis not found', async () => {
      prismaMock.cvAnalysis.findUnique.mockResolvedValue(null);

      await expect(service.getAnalysisById(999, 1)).rejects.toThrow(
        NotFoundException,
      );
    });

    it('should throw NotFoundException when user does not own the CV', async () => {
      prismaMock.cvAnalysis.findUnique.mockResolvedValue({
        id: 1,
        cv: { userId: 2 },
      });

      await expect(service.getAnalysisById(1, 1)).rejects.toThrow(
        NotFoundException,
      );
    });
  });
});
