import { Test, TestingModule } from '@nestjs/testing';
import { UsersController } from '../../../src/modules/users/users.controller';
import { UsersService } from '../../../src/modules/users/users.service';
import { CreateUserDto } from '../../../src/modules/users/dto/create-user.dto';
import { UpdateUserDto } from '../../../src/modules/users/dto/update-user.dto';
import { UserRole } from '../../../src/modules/users/entities/user.entity';
import { ForbiddenException } from '@nestjs/common';

describe('UsersController (Controlador de Usuarios)', () => {
  let controller: UsersController;
  let service: UsersService;

  const mockUsersService = {
    create: jest.fn(),
    findAll: jest.fn(),
    findOne: jest.fn(),
    update: jest.fn(),
    remove: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [UsersController],
      providers: [
        { provide: UsersService, useValue: mockUsersService },
      ],
    }).compile();

    controller = module.get<UsersController>(UsersController);
    service = module.get<UsersService>(UsersService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('debería estar definido', () => {
    expect(controller).toBeDefined();
  });

  describe('create (Crear Usuario)', () => {
    it('debería crear un usuario correctamente como ADMIN', async () => {
      const dto: CreateUserDto = { 
        email: 'test@test.com', 
        password: 'pass', 
        name: 'Test', 
        role: UserRole.CLIENT 
      };
      const resultado = { id: '1', ...dto };
      mockUsersService.create.mockResolvedValue(resultado);

      const req = { user: { role: UserRole.ADMIN } };
      
      expect(await controller.create(dto, req)).toBe(resultado);
      expect(mockUsersService.create).toHaveBeenCalledWith(dto);
    });

    it('debería permitir a SUPERVISOR crear solo AGENTES de su área', async () => {
      const dto: CreateUserDto = { 
        email: 'agent@test.com', 
        password: 'pass', 
        name: 'Agent', 
        role: UserRole.AGENT 
      };
      const resultado = { id: '1', ...dto, area: 'area1' };
      mockUsersService.create.mockResolvedValue(resultado);

      const req = { user: { role: UserRole.SUPERVISOR, area: 'area1' } };
      
      expect(await controller.create(dto, req)).toBe(resultado);
      expect(dto.area).toBe('area1');
      expect(mockUsersService.create).toHaveBeenCalledWith(dto);
    });

    it('debería prohibir a SUPERVISOR crear otros roles', () => {
      const dto: CreateUserDto = { 
        email: 'admin@test.com', 
        password: 'pass', 
        name: 'Admin', 
        role: UserRole.ADMIN 
      };
      
      const req = { user: { role: UserRole.SUPERVISOR } };
      
      expect(() => controller.create(dto, req)).toThrow(ForbiddenException);
    });
  });

  describe('findAll (Obtener Usuarios)', () => {
    it('debería retornar todos los usuarios para ADMIN', async () => {
      const resultado = [{ email: 'test@test.com' }];
      mockUsersService.findAll.mockResolvedValue(resultado);

      const req = { user: { role: UserRole.ADMIN } };
      expect(await controller.findAll({}, req)).toBe(resultado);
      expect(mockUsersService.findAll).toHaveBeenCalled();
    });

    it('debería filtrar usuarios para SUPERVISOR (solo sus agentes)', async () => {
      const resultado = [{ email: 'agent@test.com' }];
      mockUsersService.findAll.mockResolvedValue(resultado);

      const req = { user: { role: UserRole.SUPERVISOR, area: { _id: 'area1' } } };
      await controller.findAll({}, req);

      expect(mockUsersService.findAll).toHaveBeenCalledWith(expect.objectContaining({
        area: 'area1',
        role: UserRole.AGENT
      }));
    });
  });

  describe('findOne (Obtener Usuario por ID)', () => {
    it('debería retornar un usuario específico', async () => {
      const resultado = { email: 'test@test.com' };
      mockUsersService.findOne.mockResolvedValue(resultado);

      expect(await controller.findOne('1')).toBe(resultado);
      expect(mockUsersService.findOne).toHaveBeenCalledWith('1');
    });
  });

  describe('update (Actualizar Usuario)', () => {
    it('debería actualizar un usuario como ADMIN', async () => {
      const dto: UpdateUserDto = { name: 'Nuevo Nombre' };
      const resultado = { id: '1', ...dto };
      mockUsersService.update.mockResolvedValue(resultado);

      const req = { user: { role: UserRole.ADMIN } };
      
      expect(await controller.update('1', dto, req)).toBe(resultado);
      expect(mockUsersService.update).toHaveBeenCalledWith('1', dto);
    });

    it('debería prohibir a SUPERVISOR actualizar usuarios de otras áreas', async () => {
      const dto: UpdateUserDto = { name: 'Nuevo Nombre' };
      const targetUser = { 
        role: UserRole.AGENT, 
        area: { toString: () => 'otherArea' } 
      };
      mockUsersService.findOne.mockResolvedValue(targetUser);

      const req = { user: { role: UserRole.SUPERVISOR, area: { toString: () => 'myArea' } } };
      
      await expect(controller.update('1', dto, req)).rejects.toThrow(ForbiddenException);
    });

    it('debería prohibir a SUPERVISOR cambiar el rol del agente', async () => {
      const dto: UpdateUserDto = { role: UserRole.ADMIN };
      const targetUser = { 
        role: UserRole.AGENT, 
        area: { toString: () => 'myArea' } 
      };
      mockUsersService.findOne.mockResolvedValue(targetUser);

      const req = { user: { role: UserRole.SUPERVISOR, area: { toString: () => 'myArea' } } };
      
      await expect(controller.update('1', dto, req)).rejects.toThrow(ForbiddenException);
    });
  });

  describe('remove (Eliminar Usuario)', () => {
    it('debería eliminar un usuario como ADMIN', async () => {
      mockUsersService.remove.mockResolvedValue({ deleted: true });

      const req = { user: { role: UserRole.ADMIN } };
      expect(await controller.remove('1', req)).toEqual({ deleted: true });
      expect(mockUsersService.remove).toHaveBeenCalledWith('1');
    });

    it('debería prohibir a SUPERVISOR eliminar usuarios que no sean agentes', async () => {
      const targetUser = { 
        role: UserRole.CLIENT, 
        area: { toString: () => 'myArea' } 
      };
      mockUsersService.findOne.mockResolvedValue(targetUser);

      const req = { user: { role: UserRole.SUPERVISOR, area: { toString: () => 'myArea' } } };
      
      await expect(controller.remove('1', req)).rejects.toThrow(ForbiddenException);
    });
  });
});
