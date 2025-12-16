import { Test, TestingModule } from '@nestjs/testing';
import { ClaimsController } from '../../../src/modules/claims/claims.controller';
import { ClaimsService } from '../../../src/modules/claims/claims.service';
import { ClaimsMapper } from '../../../src/modules/claims/claims.mapper';
import { CreateClaimDto } from '../../../src/modules/claims/dto/create-claim.dto';
import { AddFeedbackDto } from '../../../src/modules/claims/dto/add-feedback.dto';
import { CreateInternalCommentDto } from '../../../src/modules/claims/dto/create-internal-comment.dto';
import { UserRole } from '../../../src/modules/users/entities/user.entity';
import { ClaimType, ClaimPriority, ClaimCriticality } from '../../../src/modules/claims/entities/claim.entity';
import { ForbiddenException } from '@nestjs/common';

describe('ClaimsController (Controlador de Reclamos)', () => {
  let controller: ClaimsController;
  let service: ClaimsService;

  const mockClaimsService = {
    create: jest.fn(),
    findAll: jest.fn(),
    findOne: jest.fn(),
    addFeedback: jest.fn(),
    addInternalComment: jest.fn(),
    getInternalComments: jest.fn(),
    getHistory: jest.fn(),
    update: jest.fn(),
    remove: jest.fn(),
  };

  const mockClaimsMapper = {};

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [ClaimsController],
      providers: [
        { provide: ClaimsService, useValue: mockClaimsService },
        { provide: ClaimsMapper, useValue: mockClaimsMapper },
      ],
    }).compile();

    controller = module.get<ClaimsController>(ClaimsController);
    service = module.get<ClaimsService>(ClaimsService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('debería estar definido', () => {
    expect(controller).toBeDefined();
  });

  describe('create (Crear Reclamo)', () => {
    it('debería crear un reclamo asignando el cliente si es CLIENTE', async () => {
      const dto: CreateClaimDto = { 
        title: 'Problema', 
        description: 'Desc', 
        projectId: '000000000000000000000001',
        type: ClaimType.TECHNICAL_SUPPORT,
        priority: ClaimPriority.MEDIUM,
        criticality: ClaimCriticality.MEDIUM,
        clientId: '000000000000000000000002',
        areaId: '000000000000000000000003'
      };
      const resultado = { id: '1', ...dto };
      mockClaimsService.create.mockResolvedValue(resultado);

      const req = { user: { role: UserRole.CLIENT, userId: 'user1' } };
      
      expect(await controller.create(dto, req)).toBe(resultado);
      expect(dto.clientId).toBe('user1'); 
      expect(mockClaimsService.create).toHaveBeenCalledWith(dto);
    });

    it('debería crear un reclamo sin asignar cliente si no es CLIENTE', async () => {
      const dto: CreateClaimDto = { 
        title: 'Problema', 
        description: 'Desc', 
        projectId: '000000000000000000000001',
        type: ClaimType.TECHNICAL_SUPPORT,
        priority: ClaimPriority.MEDIUM,
        criticality: ClaimCriticality.MEDIUM,
        clientId: '000000000000000000000002',
        areaId: '000000000000000000000003'
      };
      const resultado = { id: '1', ...dto };
      mockClaimsService.create.mockResolvedValue(resultado);

      const req = { user: { role: UserRole.ADMIN, userId: 'admin1' } };
      
      expect(await controller.create(dto, req)).toBe(resultado);
      // Cuando no es cliente, no se sobrescribe el clientId automáticamente en el controlador
      // a menos que la lógica del controlador lo haga.
      // Revisando el controlador:
      // if (req.user.role === UserRole.CLIENT) { createClaimDto.clientId = req.user.userId; }
      // Por lo tanto, para ADMIN, el clientId se mantiene como venía en el DTO.
      expect(dto.clientId).toBe('000000000000000000000002');
      expect(mockClaimsService.create).toHaveBeenCalledWith(dto);
    });
  });

  describe('findAll (Obtener Reclamos)', () => {
    it('debería retornar reclamos filtrados por cliente si es CLIENTE', async () => {
      const resultado = [{ title: 'Reclamo 1' }];
      mockClaimsService.findAll.mockResolvedValue(resultado);

      const req = { user: { role: UserRole.CLIENT, userId: 'client1' } };
      await controller.findAll({}, req);
      
      expect(mockClaimsService.findAll).toHaveBeenCalledWith(expect.objectContaining({
        clientId: 'client1',
        maskInternalAreas: true
      }));
    });

    it('debería filtrar por área si es AGENTE', async () => {
      const resultado = [{ title: 'Reclamo Agente' }];
      mockClaimsService.findAll.mockResolvedValue(resultado);

      const req = { user: { role: UserRole.AGENT, area: { _id: 'area1' } } };
      await controller.findAll({}, req);

      expect(mockClaimsService.findAll).toHaveBeenCalledWith(expect.objectContaining({
        areaId: 'area1'
      }));
    });

    it('debería filtrar por área o nulo si es SUPERVISOR', async () => {
      const resultado = [{ title: 'Reclamo Supervisor' }];
      mockClaimsService.findAll.mockResolvedValue(resultado);

      const req = { user: { role: UserRole.SUPERVISOR, area: { _id: 'area1' } } };
      await controller.findAll({}, req);

      expect(mockClaimsService.findAll).toHaveBeenCalledWith(expect.objectContaining({
        areaIdOrNull: 'area1'
      }));
    });
  });

  describe('addFeedback (Agregar Feedback)', () => {
    it('debería permitir agregar feedback si el reclamo pertenece al cliente', async () => {
      const dto: AddFeedbackDto = { feedback: 'Buen servicio', rating: 5 };
      const reclamo = { id: '1', client: { toString: () => 'client1' } };
      mockClaimsService.findOne.mockResolvedValue(reclamo);
      mockClaimsService.addFeedback.mockResolvedValue(true);

      const req = { user: { role: UserRole.CLIENT, userId: 'client1' } };
      
      await controller.addFeedback('1', dto, req);
      expect(mockClaimsService.addFeedback).toHaveBeenCalledWith('1', 'client1', dto);
    });

    it('debería lanzar error si el reclamo no pertenece al cliente', async () => {
      const dto: AddFeedbackDto = { feedback: 'Mal servicio', rating: 1 };
      const reclamo = { id: '1', client: { toString: () => 'otherClient' } };
      mockClaimsService.findOne.mockResolvedValue(reclamo);

      const req = { user: { role: UserRole.CLIENT, userId: 'client1' } };
      
      await expect(controller.addFeedback('1', dto, req)).rejects.toThrow(ForbiddenException);
    });
  });

  describe('addInternalComment (Agregar Comentario Interno)', () => {
    it('debería agregar un comentario interno', async () => {
      const dto: CreateInternalCommentDto = { message: 'Nota interna' };
      const resultado = { id: 'c1', ...dto };
      mockClaimsService.addInternalComment.mockResolvedValue(resultado);

      const req = { user: { role: UserRole.AGENT, userId: 'agent1' } };
      
      expect(await controller.addInternalComment('1', dto, req)).toBe(resultado);
      expect(mockClaimsService.addInternalComment).toHaveBeenCalledWith('1', 'agent1', dto);
    });
  });

  describe('getInternalComments (Obtener Comentarios Internos)', () => {
    it('debería retornar los comentarios internos', async () => {
      const resultado = [{ message: 'Nota interna' }];
      mockClaimsService.getInternalComments.mockResolvedValue(resultado);

      expect(await controller.getInternalComments('1')).toBe(resultado);
      expect(mockClaimsService.getInternalComments).toHaveBeenCalledWith('1');
    });
  });

  describe('findOne (Obtener Reclamo por ID)', () => {
    it('debería enmascarar áreas internas para CLIENTES', async () => {
      const resultado = { title: 'Reclamo' };
      mockClaimsService.findOne.mockResolvedValue(resultado);

      const req = { user: { role: UserRole.CLIENT } };
      await controller.findOne('1', req);

      expect(mockClaimsService.findOne).toHaveBeenCalledWith('1', expect.objectContaining({
        maskInternalAreas: true
      }));
    });

    it('debería retornar el reclamo sin enmascarar para ADMIN', async () => {
      const resultado = { title: 'Reclamo' };
      mockClaimsService.findOne.mockResolvedValue(resultado);

      const req = { user: { role: UserRole.ADMIN } };
      await controller.findOne('1', req);

      expect(mockClaimsService.findOne).toHaveBeenCalledWith('1', {});
    });
  });

  describe('getHistory (Obtener Historial)', () => {
    it('debería retornar el historial del reclamo', async () => {
      const resultado = [{ action: 'Created' }];
      mockClaimsService.getHistory.mockResolvedValue(resultado);

      expect(await controller.getHistory('1')).toBe(resultado);
      expect(mockClaimsService.getHistory).toHaveBeenCalledWith('1');
    });
  });

  describe('update (Actualizar Reclamo)', () => {
    it('debería actualizar un reclamo', async () => {
      const dto = { status: 'RESOLVED' };
      const resultado = { id: '1', ...dto };
      mockClaimsService.update.mockResolvedValue(resultado);

      expect(await controller.update('1', dto as any)).toBe(resultado);
      expect(mockClaimsService.update).toHaveBeenCalledWith('1', dto);
    });
  });

  describe('remove (Eliminar Reclamo)', () => {
    it('debería eliminar un reclamo', async () => {
      const resultado = { deleted: true };
      mockClaimsService.remove.mockResolvedValue(resultado);

      expect(await controller.remove('1')).toBe(resultado);
      expect(mockClaimsService.remove).toHaveBeenCalledWith('1');
    });
  });
});
