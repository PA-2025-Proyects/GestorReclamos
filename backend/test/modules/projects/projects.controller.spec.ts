import { Test, TestingModule } from '@nestjs/testing';
import { ProjectsController } from '../../../src/modules/projects/projects.controller';
import { ProjectsService } from '../../../src/modules/projects/projects.service';
import { CreateProjectDto } from '../../../src/modules/projects/dto/create-project.dto';
import { UpdateProjectDto } from '../../../src/modules/projects/dto/update-project.dto';
import { UserRole } from '../../../src/modules/users/entities/user.entity';
import { ProjectType } from '../../../src/modules/projects/entities/project.entity';
import { ForbiddenException } from '@nestjs/common';

describe('ProjectsController (Controlador de Proyectos)', () => {
  let controller: ProjectsController;
  let service: ProjectsService;

  const mockProjectsService = {
    createWithRole: jest.fn(),
    findAllByRole: jest.fn(),
    findOne: jest.fn(),
    update: jest.fn(),
    updateWithAuthorization: jest.fn(),
    removeWithAuthorization: jest.fn(),
    findByClient: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [ProjectsController],
      providers: [
        { provide: ProjectsService, useValue: mockProjectsService },
      ],
    }).compile();

    controller = module.get<ProjectsController>(ProjectsController);
    service = module.get<ProjectsService>(ProjectsService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('debería estar definido', () => {
    expect(controller).toBeDefined();
  });

  describe('create (Crear Proyecto)', () => {
    it('debería crear un proyecto asignando el cliente si es CLIENTE', async () => {
      const dto: CreateProjectDto = {
        name: 'Proyecto 1',
        description: 'Desc',
        type: ProjectType.SOFTWARE_DEV,
        clientId: '000000000000000000000001',
      };
      const resultado = { id: '1', ...dto };
      mockProjectsService.createWithRole.mockResolvedValue(resultado);

      const req = { user: { role: UserRole.CLIENT, userId: 'client1' } };

      expect(await controller.create(dto, req)).toBe(resultado);
      expect(mockProjectsService.createWithRole).toHaveBeenCalledWith(
        dto,
        UserRole.CLIENT,
        'client1',
      );
    });
  });

  describe('findAll (Obtener Proyectos)', () => {
    it('debería retornar proyectos filtrados por cliente si es CLIENTE', async () => {
      const resultado = [{ name: 'Proyecto 1' }];
      mockProjectsService.findAllByRole.mockResolvedValue(resultado);

      const req = { user: { role: UserRole.CLIENT, userId: 'client1' } };
      expect(await controller.findAll({}, req)).toBe(resultado);

      expect(mockProjectsService.findAllByRole).toHaveBeenCalledWith(
        {},
        req.user,
      );
    });

    it('debería retornar todos los proyectos si es ADMIN', async () => {
      const resultado = [{ name: 'Proyecto 1' }];
      mockProjectsService.findAllByRole.mockResolvedValue(resultado);

      const req = { user: { role: UserRole.ADMIN } };
      expect(await controller.findAll({}, req)).toBe(resultado);

      expect(mockProjectsService.findAllByRole).toHaveBeenCalledWith({}, req.user);
    });
  });

  describe('findOne (Obtener Proyecto por ID)', () => {
    it('debería retornar un proyecto específico', async () => {
      const resultado = { name: 'Proyecto 1' };
      mockProjectsService.findOne.mockResolvedValue(resultado);

      expect(await controller.findOne('1')).toBe(resultado);
      expect(mockProjectsService.findOne).toHaveBeenCalledWith('1');
    });
  });

  describe('findByClient (Buscar Proyectos por Cliente)', () => {
    it('debería retornar proyectos de un cliente específico', async () => {
      const resultado = [{ name: 'Proyecto Cliente' }];
      mockProjectsService.findByClient.mockResolvedValue(resultado);

      expect(await controller.findByClient('client1')).toBe(resultado);
      expect(mockProjectsService.findByClient).toHaveBeenCalledWith('client1');
    });
  });

  describe('update (Actualizar Proyecto)', () => {
    it('debería permitir actualizar si el proyecto pertenece al cliente', async () => {
      const dto: UpdateProjectDto = { name: 'Nombre Actualizado' };
      mockProjectsService.updateWithAuthorization.mockResolvedValue({ id: '1', ...dto });

      const req = { user: { role: UserRole.CLIENT, userId: 'client1' } };

      expect(await controller.update('1', dto, req)).toEqual({ id: '1', ...dto });
      expect(mockProjectsService.updateWithAuthorization).toHaveBeenCalledWith(
        '1',
        dto,
        UserRole.CLIENT,
        'client1',
      );
    });

    it('debería prohibir actualizar si el proyecto no pertenece al cliente', async () => {
      const dto: UpdateProjectDto = { name: 'Nombre Actualizado' };
      mockProjectsService.updateWithAuthorization.mockRejectedValue(new ForbiddenException());

      const req = { user: { role: UserRole.CLIENT, userId: 'client1' } };

      await expect(controller.update('1', dto, req)).rejects.toThrow(
        ForbiddenException,
      );
    });
  });

  describe('remove (Eliminar Proyecto)', () => {
    it('debería permitir eliminar si es ADMIN', async () => {
      mockProjectsService.removeWithAuthorization.mockResolvedValue({ deleted: true });

      const req = { user: { role: UserRole.ADMIN, userId: 'admin1' } };
      expect(await controller.remove('1', req)).toEqual({ deleted: true });

      expect(mockProjectsService.removeWithAuthorization).toHaveBeenCalledWith(
        '1',
        UserRole.ADMIN,
        'admin1',
      );
    });

    it('debería prohibir eliminar si el cliente tiene reclamos pendientes', async () => {
      mockProjectsService.removeWithAuthorization.mockRejectedValue(new ForbiddenException());

      const req = { user: { role: UserRole.CLIENT, userId: 'client1' } };

      await expect(controller.remove('1', req)).rejects.toThrow(
        ForbiddenException,
      );
    });
  });
});
