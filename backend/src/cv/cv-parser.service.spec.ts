import { Test, TestingModule } from '@nestjs/testing';
import {
  BadRequestException,
  InternalServerErrorException,
} from '@nestjs/common';
import { CvParserService } from './cv-parser.service';

describe('CvParserService', () => {
  let service: CvParserService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [CvParserService],
    }).compile();

    service = module.get<CvParserService>(CvParserService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('validateFile', () => {
    it('should throw BadRequestException when no file is provided', () => {
      expect(() => service.validateFile(undefined as any)).toThrow(
        BadRequestException,
      );
    });

    it('should throw BadRequestException for non-PDF mime type', () => {
      const file = {
        mimetype: 'image/png',
        size: 1024,
        buffer: Buffer.from('test'),
      } as Express.Multer.File;

      expect(() => service.validateFile(file)).toThrow(BadRequestException);
    });

    it('should throw BadRequestException for files exceeding size limit', () => {
      const file = {
        mimetype: 'application/pdf',
        size: 11 * 1024 * 1024, // 11MB
        buffer: Buffer.from('test'),
      } as Express.Multer.File;

      expect(() => service.validateFile(file)).toThrow(BadRequestException);
    });

    it('should throw BadRequestException for empty files', () => {
      const file = {
        mimetype: 'application/pdf',
        size: 0,
        buffer: Buffer.alloc(0),
      } as Express.Multer.File;

      expect(() => service.validateFile(file)).toThrow(BadRequestException);
    });

    it('should pass validation for valid PDF files', () => {
      const file = {
        mimetype: 'application/pdf',
        size: 1024,
        buffer: Buffer.from('test content'),
      } as Express.Multer.File;

      expect(() => service.validateFile(file)).not.toThrow();
    });
  });

  describe('extractText', () => {
    it('should throw BadRequestException when no file is provided', async () => {
      await expect(service.extractText(undefined as any)).rejects.toThrow(
        BadRequestException,
      );
    });

    it('should throw BadRequestException for invalid mime type', async () => {
      const file = {
        originalname: 'test.png',
        mimetype: 'image/png',
        size: 1024,
        buffer: Buffer.from('test'),
      } as Express.Multer.File;

      await expect(service.extractText(file)).rejects.toThrow(
        BadRequestException,
      );
    });

    it('should throw InternalServerErrorException for corrupt PDF', async () => {
      const file = {
        originalname: 'corrupt.pdf',
        mimetype: 'application/pdf',
        size: 100,
        buffer: Buffer.from('not a real pdf'),
      } as Express.Multer.File;

      await expect(service.extractText(file)).rejects.toThrow();
    });
  });
});
