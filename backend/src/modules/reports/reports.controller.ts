import { Controller, Get, Param, Res, Header } from '@nestjs/common';
import { ReportsService } from './reports.service';
import type { Response } from 'express';

@Controller('reports')
export class ReportsController {
  constructor(private readonly reportsService: ReportsService) {}

  @Get('dashboard')
  getDashboard() {
      return this.reportsService.getDashboardStats();
  }
  
  @Get('export/csv')
  @Header('Content-Type', 'text/csv')
  @Header('Content-Disposition', 'attachment; filename="claims_report.csv"')
  async exportCsv(@Res() res: Response) {
      const csv = await this.reportsService.generateCsvReport();
      res.send(csv);
  }

  @Get('client/:clientId')
  getClientReports(@Param('clientId') clientId: string) {
      return this.reportsService.getClaimsByClient(clientId);
  }
}
