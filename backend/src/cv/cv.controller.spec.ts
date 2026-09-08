import { Test, TestingModule } from '@nestjs/testing';
import { CvController } from './cv.controller';
import { CvService } from './cv.service';
import { AuthGuard } from '../users/guards/auth.guard';

describe('CvController', () => {
  let controller: CvController;
  let cvServiceMock: any;

  beforeEach(async () => {
    cvServiceMock = {
      analyzeCv: jest.fn(),
      getAnalysesByUser: jest.fn(),
      getAnalysisById: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      controllers: [CvController],
      providers: [{ provide: CvService, useValue: cvServiceMock }],
    })
      .overrideGuard(AuthGuard)
      .useValue({ canActivate: () => true })
      .compile();

    controller = module.get<CvController>(CvController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('analyzeCv', () => {
    it('should call cvService.analyzeCv with correct params', async () => {
      const mockFile = {
        originalname: 'test.pdf',
        mimetype: 'application/pdf',
      } as Express.Multer.File;
      const mockReq = { user: { sub: 1, email: 'test@test.com' } } as any;
      const mockResult = { id: 1, overallScore: 82 };

      cvServiceMock.analyzeCv.mockResolvedValue(mockResult);

      const result = await controller.analyzeCv(mockFile, mockReq);

      expect(cvServiceMock.analyzeCv).toHaveBeenCalledWith(mockFile, 1);
      expect(result).toEqual(mockResult);
    });
  });

  describe('getAnalyses', () => {
    it('should call cvService.getAnalysesByUser with user id', async () => {
      const mockReq = { user: { sub: 1 } } as any;
      cvServiceMock.getAnalysesByUser.mockResolvedValue([]);

      await controller.getAnalyses(mockReq);

      expect(cvServiceMock.getAnalysesByUser).toHaveBeenCalledWith(1);
    });
  });

  describe('getAnalysis', () => {
    it('should call cvService.getAnalysisById with correct params', async () => {
      const mockReq = { user: { sub: 1 } } as any;
      cvServiceMock.getAnalysisById.mockResolvedValue({ id: 1 });

      await controller.getAnalysis(1, mockReq);

      expect(cvServiceMock.getAnalysisById).toHaveBeenCalledWith(1, 1);
    });
  });
});
