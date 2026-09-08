import {
  Injectable,
  Logger,
  BadRequestException,
  InternalServerErrorException,
} from '@nestjs/common';
import { PDFParse } from 'pdf-parse';

const ALLOWED_MIME_TYPES = ['application/pdf'];
const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB

@Injectable()
export class CvParserService {
  private readonly logger = new Logger(CvParserService.name);

  validateFile(file: Express.Multer.File): void {
    if (!file) {
      throw new BadRequestException('No file uploaded');
    }

    if (!ALLOWED_MIME_TYPES.includes(file.mimetype)) {
      throw new BadRequestException(
        `Unsupported file type: ${file.mimetype}. Only PDF files are accepted.`,
      );
    }

    if (file.size > MAX_FILE_SIZE) {
      throw new BadRequestException(
        `File too large: ${(file.size / 1024 / 1024).toFixed(1)}MB. Maximum allowed size is 10MB.`,
      );
    }

    if (file.size === 0) {
      throw new BadRequestException('File is empty');
    }
  }

  async extractText(file: Express.Multer.File): Promise<string> {
    this.validateFile(file);

    try {
      const parser = new PDFParse({ data: new Uint8Array(file.buffer) });
      const textResult = await parser.getText();
      const text = textResult.text?.trim();

      if (!text || text.length < 50) {
        throw new BadRequestException(
          'Could not extract meaningful text from the PDF. The document may be scanned, encrypted, or contain only images.',
        );
      }

      this.logger.log(
        `Extracted ${text.length} characters from PDF: ${file.originalname}`,
      );

      return text;
    } catch (error) {
      if (error instanceof BadRequestException) {
        throw error;
      }

      this.logger.error(
        `PDF parsing failed: ${error instanceof Error ? error.message : String(error)}`,
      );
      throw new InternalServerErrorException(
        'Failed to parse the PDF file. Please ensure it is a valid, non-encrypted PDF.',
      );
    }
  }
}
