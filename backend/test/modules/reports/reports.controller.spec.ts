import { Test, TestingModule } from '@nestjs/testing';
import { ReportsController } from '../../../src/modules/reports/reports.controller';
import { ReportsService } from '../../../src/modules/reports/reports.service';
import { UserRole } from '../../../src/modules/users/entities/user.entity';
import { Types } from 'mongoose';

describe('ReportsController (Controlador de Reportes)', () => {
  let controller: ReportsController;
  let service: ReportsService;

  const mockReportsService = {
    getDashboardStatsByRole: jest.fn(),
    handleWeeklyReport: jest.fn(),
    generateCsvReport: jest.fn(),
    getClaimsByClient: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [ReportsController],
      providers: [
        {
          provide: ReportsService,
          useValue: mockReportsService,
        },
      ],
    }).compile();

    controller = module.get<ReportsController>(ReportsController);
    service = module.get<ReportsService>(ReportsService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('debería estar definido', () => {
    expect(controller).toBeDefined();
  });

  describe('getDashboardStats (Estadísticas del Dashboard)', () => {
    it('debería retornar estadísticas para ADMIN (sin filtro de área)', async () => {
      const req = { user: { role: UserRole.ADMIN } };
      const result = { total: 10 };
      mockReportsService.getDashboardStatsByRole.mockResolvedValue(result);

      expect(await controller.getDashboardStats({}, req)).toBe(result);
      expect(mockReportsService.getDashboardStatsByRole).toHaveBeenCalledWith({}, req.user);
    });

    it('debería retornar estadísticas filtradas para SUPERVISOR', async () => {
      const areaId = new Types.ObjectId();
      const req = { user: { role: UserRole.SUPERVISOR, area: areaId } };
      const result = { total: 5 };
      mockReportsService.getDashboardStatsByRole.mockResolvedValue(result);

      expect(await controller.getDashboardStats({}, req)).toBe(result);
      expect(mockReportsService.getDashboardStatsByRole).toHaveBeenCalledWith({}, req.user);
    });
  });

  describe('triggerWeeklyReport (Reporte Semanal Manual)', () => {
    it('debería disparar el reporte semanal', async () => {
      mockReportsService.handleWeeklyReport.mockResolvedValue(undefined);

      const result = await controller.triggerWeeklyReport();
      expect(result).toEqual({
        message: 'Informe semanal generado manualmente',
      });
      expect(mockReportsService.handleWeeklyReport).toHaveBeenCalled();
    });
  });

  describe('getClientReports (Reportes por Cliente)', () => {
    it('debería retornar reclamos por cliente', async () => {
      const clientId = 'client1';
      const result = [{ id: '1' }];
      mockReportsService.getClaimsByClient.mockResolvedValue(result);

      expect(await controller.getClientReports(clientId)).toBe(result);
      expect(mockReportsService.getClaimsByClient).toHaveBeenCalledWith(
        clientId,
      );
    });
  });
});
