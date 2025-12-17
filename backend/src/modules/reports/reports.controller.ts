// Importaciones
import { Controller, Get, Post, Query, UseGuards, Request, Header, Res, Param } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { ReportsService } from './reports.service';
import type { Response } from 'express';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { UserRole } from '../users/entities/user.entity';
import { Types } from 'mongoose';

// Controlador de informes
@ApiTags('Reports')
@ApiBearerAuth()
@Controller('reports')
@UseGuards(JwtAuthGuard, RolesGuard)
export class ReportsController {
  constructor(private readonly reportsService: ReportsService) {}

    // Obtiene estadísticas del panel
    @Get('dashboard')
    @Roles(UserRole.ADMIN, UserRole.SUPERVISOR)
    @ApiOperation({ summary: 'Obtener estadísticas del dashboard' })
    async getDashboardStats(@Query() query: any, @Request() req) {
      const filter: any = {};
      const limit = query.limit ? parseInt(query.limit) : 5;

      // Filtro de Fechas
      if (query.startDate || query.endDate) {
          filter.createdAt = {};
          if (query.startDate) filter.createdAt.$gte = new Date(query.startDate);
          if (query.endDate) filter.createdAt.$lte = new Date(query.endDate);
      }

      // Filtro por Tipo de Reclamo
      if (query.type) {
          filter.type = query.type;
      }

      // Filtro por Área
      if (req.user.role === UserRole.SUPERVISOR) {
          const areaId = req.user.area?._id || req.user.area;
          if (areaId) {
               filter.area = new Types.ObjectId(areaId.toString());
          } else {
               // Filtramos por un ID ficticio para devolver ceros
               filter.area = new Types.ObjectId("000000000000000000000000");
          }
      } else if (query.area) {
          filter.area = new Types.ObjectId(query.area);
      }

      return this.reportsService.getDashboardStats(filter, limit);
    }
  
  @Post('trigger-weekly')
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'Generar reporte semanal manualmente' })
  async triggerWeeklyReport() {
      await this.reportsService.handleWeeklyReport();
      return { message: 'Informe semanal generado manualmente' };
  }
  
  // Exporta reporte a CSV
  @Get('export/csv')
  @Header('Content-Type', 'text/csv')
  @Header('Content-Disposition', 'attachment; filename="reporte_reclamos.csv"')
  @ApiOperation({ summary: 'Exportar reclamos a CSV' })
  async exportCsv(@Res() res: Response) {
      const csv = await this.reportsService.generateCsvReport();
      res.send(csv);
  }

  @Get('client/:clientId')
  @ApiOperation({ summary: 'Obtener reportes de cliente' })
  getClientReports(@Param('clientId') clientId: string) {
      return this.reportsService.getClaimsByClient(clientId);
  }
}
