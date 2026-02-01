import { Module } from '@nestjs/common';
import { ReportsService } from './reports.service';
import { ReportsController } from './reports.controller';
import { ClaimsModule } from '../claims/claims.module';
import { NotificationsModule } from '../notifications/notifications.module';
import { GenerateDashboardStatsUseCase } from './use-cases/generate-dashboard-stats.use-case';
import { ExportCsvReportUseCase } from './use-cases/export-csv-report.use-case';
import { BuildDashboardFilterUseCase } from './use-cases/build-dashboard-filter.use-case';

@Module({
  imports: [ClaimsModule, NotificationsModule],
  controllers: [ReportsController],
  providers: [ReportsService, GenerateDashboardStatsUseCase, ExportCsvReportUseCase, BuildDashboardFilterUseCase],
})
export class ReportsModule {}
