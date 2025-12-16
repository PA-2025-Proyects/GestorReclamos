import { Test, TestingModule } from '@nestjs/testing';
import { UploadsController } from '../../../src/modules/uploads/uploads.controller';
import { UploadsService } from '../../../src/modules/uploads/uploads.service';
import { BadRequestException } from '@nestjs/common';

describe('UploadsController (Controlador de Subidas)', () => {
  let controller: UploadsController;
  let service: UploadsService;

  const mockUploadsService = {
    getFilePath: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [UploadsController],
      providers: [
        {
          provide: UploadsService,
          useValue: mockUploadsService,
        },
      ],
    }).compile();

    controller = module.get<UploadsController>(UploadsController);
    service = module.get<UploadsService>(UploadsService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('debería estar definido', () => {
    expect(controller).toBeDefined();
  });

  describe('uploadFile', () => {
    it('debería retornar información del archivo subido', () => {
      const file = {
        filename: 'test.jpg',
        originalname: 'original.jpg',
        mimetype: 'image/jpeg',
        size: 1024,
      } as Express.Multer.File;

      mockUploadsService.getFilePath.mockReturnValue('/uploads/test.jpg');

      const result = controller.uploadFile(file);

      expect(result).toEqual({
        filename: 'test.jpg',
        path: '/uploads/test.jpg',
        originalName: 'original.jpg',
        mimetype: 'image/jpeg',
        size: 1024,
      });
      expect(mockUploadsService.getFilePath).toHaveBeenCalledWith('test.jpg');
    });

    it('debería lanzar BadRequestException si no se envía archivo', () => {
      expect(() => controller.uploadFile(null)).toThrow(BadRequestException);
    });
  });
});
