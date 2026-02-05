// Importaciones
import { Injectable, Logger } from '@nestjs/common';
import { ClaimsRepository } from '../claims/repositories/claims.repository';
import { Cron, CronExpression } from '@nestjs/schedule';
import { NotificationsService } from '../notifications/notifications.service';
import { GenerateDashboardStatsUseCase } from './use-cases/generate-dashboard-stats.use-case';
import { ExportCsvReportUseCase } from './use-cases/export-csv-report.use-case';
import { BuildDashboardFilterUseCase } from './use-cases/build-dashboard-filter.use-case';

// Servicio de informes
@Injectable()
export class ReportsService {
  private readonly logger = new Logger(ReportsService.name);

  constructor(
    private readonly claimsRepository: ClaimsRepository,
    private readonly notificationsService: NotificationsService,
    private readonly generateDashboardStatsUseCase: GenerateDashboardStatsUseCase,
    private readonly exportCsvReportUseCase: ExportCsvReportUseCase,
    private readonly buildDashboardFilterUseCase: BuildDashboardFilterUseCase,
  ) {}

  // Genera informe semanal
  @Cron(CronExpression.EVERY_WEEK)
  async handleWeeklyReport() {
    this.logger.log('Ejecutando trabajo de informe semanal...');
    const stats = await this.getDashboardStats();

    // Convierte las estadísticas a un string legible (simplificado para email)
    const reportContent = JSON.stringify(stats, null, 2);

    // Envía email al administrador (simulado)
    await this.notificationsService.sendEmail(
      'admin@company.com',
      'Reporte Semanal de Reclamos',
      `Resumen del reporte semanal:\n\n${reportContent}`,
    );
  }

  // Obtiene reclamos por cliente
  async getClaimsByClient(clientId: string) {
    return this.claimsRepository.getClaimsByClientLastMonth(clientId);
  }

  // Obtiene estadísticas del panel
  async getDashboardStats(filter: any = {}, limit: number = 5) {
    return this.generateDashboardStatsUseCase.execute(filter, limit);
  }

  // Obtiene estadísticas del panel según rol y filtros
  async getDashboardStatsByRole(query: any = {}, user: any) {
    const { filter, limit } = await this.buildDashboardFilterUseCase.execute(query, user);
    return this.getDashboardStats(filter, limit);
  }

  // Genera reporte en formato CSV
  async generateCsvReport(): Promise<string> {
    return this.exportCsvReportUseCase.execute();
  }
}
