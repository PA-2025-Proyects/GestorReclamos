import { Test, TestingModule } from '@nestjs/testing';
import { NotificationsController } from '../../../src/modules/notifications/notifications.controller';
import { NotificationsService } from '../../../src/modules/notifications/notifications.service';

describe('NotificationsController (Controlador de Notificaciones)', () => {
  let controller: NotificationsController;
  let service: NotificationsService;

  const mockNotificationsService = {
    findAllByUser: jest.fn(),
    markAllAsRead: jest.fn(),
    markAsRead: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [NotificationsController],
      providers: [
        {
          provide: NotificationsService,
          useValue: mockNotificationsService,
        },
      ],
    }).compile();

    controller = module.get<NotificationsController>(NotificationsController);
    service = module.get<NotificationsService>(NotificationsService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('debería estar definido', () => {
    expect(controller).toBeDefined();
  });

  describe('findAll (Obtener Notificaciones)', () => {
    it('debería retornar notificaciones del usuario', async () => {
      const req = { user: { userId: 'user1' } };
      const result = [{ id: '1', message: 'Notif 1' }];
      mockNotificationsService.findAllByUser.mockResolvedValue(result);

      expect(await controller.findAll(req)).toBe(result);
      expect(mockNotificationsService.findAllByUser).toHaveBeenCalledWith(
        'user1',
      );
    });
  });

  describe('markAllAsRead (Marcar todas como leídas)', () => {
    it('debería marcar todas las notificaciones como leídas', async () => {
      const req = { user: { userId: 'user1' } };
      const result = { modifiedCount: 5 };
      mockNotificationsService.markAllAsRead.mockResolvedValue(result);

      expect(await controller.markAllAsRead(req)).toBe(result);
      expect(mockNotificationsService.markAllAsRead).toHaveBeenCalledWith(
        'user1',
      );
    });
  });

  describe('markAsRead (Marcar una como leída)', () => {
    it('debería marcar una notificación específica como leída', async () => {
      const req = { user: { userId: 'user1' } };
      const id = 'notif1';
      const result = { id, read: true };
      mockNotificationsService.markAsRead.mockResolvedValue(result);

      expect(await controller.markAsRead(id, req)).toBe(result);
      expect(mockNotificationsService.markAsRead).toHaveBeenCalledWith(
        id,
        'user1',
      );
    });
  });
});
