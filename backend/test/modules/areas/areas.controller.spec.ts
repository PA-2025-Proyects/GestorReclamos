import { Test, TestingModule } from '@nestjs/testing';
import { AreasController } from '../../../src/modules/areas/areas.controller';
import { AreasService } from '../../../src/modules/areas/areas.service';
import { CreateAreaDto } from '../../../src/modules/areas/dto/create-area.dto';
import { UpdateAreaDto } from '../../../src/modules/areas/dto/update-area.dto';
import { UserRole } from '../../../src/modules/users/entities/user.entity';

describe('AreasController (Controlador de Áreas)', () => {
  let controller: AreasController;
  let service: AreasService;

  const mockAreasService = {
    create: jest.fn(),
    findAll: jest.fn(),
    findAllPublic: jest.fn(),
    findAllByRole: jest.fn(),
    findOne: jest.fn(),
    update: jest.fn(),
    remove: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [AreasController],
      providers: [
        {
          provide: AreasService,
          useValue: mockAreasService,
        },
      ],
    }).compile();

    controller = module.get<AreasController>(AreasController);
    service = module.get<AreasService>(AreasService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('debería estar definido', () => {
    expect(controller).toBeDefined();
  });

  describe('create (Crear Área)', () => {
    it('debería crear un área correctamente', async () => {
      const dto: CreateAreaDto = { name: 'Nueva Área', code: 'NA' };
      const resultado = { id: '1', ...dto };
      mockAreasService.create.mockResolvedValue(resultado);

      expect(await controller.create(dto)).toBe(resultado);
      expect(mockAreasService.create).toHaveBeenCalledWith(dto);
    });
  });

  describe('findAll (Obtener Áreas)', () => {
    it('debería retornar todas las áreas para un ADMIN', async () => {
      const resultado = [{ name: 'Área 1' }];
      mockAreasService.findAllByRole.mockResolvedValue(resultado);

      const req = { user: { role: UserRole.ADMIN } };
      expect(await controller.findAll({}, req)).toBe(resultado);
      expect(mockAreasService.findAllByRole).toHaveBeenCalledWith({}, UserRole.ADMIN);
    });

    it('debería retornar solo áreas públicas para un CLIENTE', async () => {
      const resultado = [{ name: 'Área Pública' }];
      mockAreasService.findAllByRole.mockResolvedValue(resultado);

      const req = { user: { role: UserRole.CLIENT } };
      expect(await controller.findAll({}, req)).toBe(resultado);
      expect(mockAreasService.findAllByRole).toHaveBeenCalledWith({}, UserRole.CLIENT);
    });
  });

  describe('findAllPublic (Obtener Áreas Públicas)', () => {
    it('debería retornar las áreas públicas', async () => {
      const resultado = [{ name: 'Área Pública' }];
      mockAreasService.findAllPublic.mockResolvedValue(resultado);

      expect(await controller.findAllPublic()).toBe(resultado);
      expect(mockAreasService.findAllPublic).toHaveBeenCalled();
    });
  });

  describe('findOne (Obtener Área por ID)', () => {
    it('debería retornar un área específica', async () => {
      const resultado = { name: 'Área 1' };
      mockAreasService.findOne.mockResolvedValue(resultado);

      expect(await controller.findOne('1')).toBe(resultado);
      expect(mockAreasService.findOne).toHaveBeenCalledWith('1');
    });
  });

  describe('update (Actualizar Área)', () => {
    it('debería actualizar un área existente', async () => {
      const dto: UpdateAreaDto = { name: 'Área Actualizada' };
      const resultado = { id: '1', ...dto };
      mockAreasService.update.mockResolvedValue(resultado);

      expect(await controller.update('1', dto)).toBe(resultado);
      expect(mockAreasService.update).toHaveBeenCalledWith('1', dto);
    });
  });

  describe('remove (Eliminar Área)', () => {
    it('debería eliminar un área', async () => {
      const resultado = { deleted: true };
      mockAreasService.remove.mockResolvedValue(resultado);

      expect(await controller.remove('1')).toBe(resultado);
      expect(mockAreasService.remove).toHaveBeenCalledWith('1');
    });
  });
});
