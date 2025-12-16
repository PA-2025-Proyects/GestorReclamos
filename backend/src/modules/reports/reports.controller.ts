// Importaciones
import { Controller, Get, Post, Query, UseGuards, Request, Header, Res, Param } from '@nestjs/common';
import { ReportsService } from './reports.service';
import type { Response } from 'express';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { UserRole } from '../users/entities/user.entity';
import { Types } from 'mongoose';

// Controlador de informes
@Controller('reports')
@UseGuards(JwtAuthGuard, RolesGuard)
export class ReportsController {
  constructor(private readonly reportsService: ReportsService) {}

    // Obtiene estadísticas del panel
    @Get('dashboard')
    @Roles(UserRole.ADMIN, UserRole.SUPERVISOR)
    async getDashboardStats(@Query() query: any, @Request() req) {
      const filter: any = {};
      if (req.user.role === UserRole.SUPERVISOR) {
          const areaId = req.user.area?._id || req.user.area;
          if (areaId) {
               filter.area = new Types.ObjectId(areaId.toString());
          } else {
               // Filtramos por un ID ficticio para devolver ceros
               filter.area = new Types.ObjectId("000000000000000000000000");
          }
      }
      return this.reportsService.getDashboardStats(filter);
  }
  
  @Post('trigger-weekly')
  @Roles(UserRole.ADMIN)
  async triggerWeeklyReport() {
      await this.reportsService.handleWeeklyReport();
      return { message: 'Informe semanal generado manualmente' };
  }
  
  // Exporta reporte a CSV
  @Get('export/csv')
  @Header('Content-Type', 'text/csv')
  @Header('Content-Disposition', 'attachment; filename="reporte_reclamos.csv"')
  async exportCsv(@Res() res: Response) {
      const csv = await this.reportsService.generateCsvReport();
      res.send(csv);
  }

  @Get('client/:clientId')
  getClientReports(@Param('clientId') clientId: string) {
      return this.reportsService.getClaimsByClient(clientId);
  }
}
