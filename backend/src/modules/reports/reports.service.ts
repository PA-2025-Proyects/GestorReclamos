// Importaciones
import { Injectable, Logger } from '@nestjs/common';
import { ClaimsRepository } from '../claims/repositories/claims.repository';
import { Cron, CronExpression } from '@nestjs/schedule';
import { NotificationsService } from '../notifications/notifications.service';

// Servicio de informes
@Injectable()
export class ReportsService {
    private readonly logger = new Logger(ReportsService.name);

    constructor(
        private readonly claimsRepository: ClaimsRepository,
        private readonly notificationsService: NotificationsService,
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
            `Resumen del reporte semanal:\n\n${reportContent}`
        );
    }

    // Obtiene reclamos por cliente
    async getClaimsByClient(clientId: string) {
        return this.claimsRepository.getClaimsByClientLastMonth(clientId);
    }

    // Obtiene estadísticas del panel
    async getDashboardStats(filter: any = {}, limit: number = 5) {
        // Extraer fechas del filtro si existen
        let startDate: Date | undefined;
        let endDate: Date | undefined;

        if (filter.createdAt && filter.createdAt.$gte) {
            startDate = new Date(filter.createdAt.$gte);
        }
        if (filter.createdAt && filter.createdAt.$lte) {
            endDate = new Date(filter.createdAt.$lte);
        }

        const [
            monthlyStats, 
            statsByType, 
            statsByStatus, 
            avgResolutionTime, 
            statsByArea, 
            statsByAssignee, 
            avgResolutionTimeByPriority,
            topClients,
            claimsCreatedVsResolved
        ] = await Promise.all([
            this.claimsRepository.getClaimsByMonth(filter),
            this.claimsRepository.getStatsByType(filter),
            this.claimsRepository.getStatsByStatus(filter),
            this.claimsRepository.getAverageResolutionTime(filter),
            this.claimsRepository.getStatsByArea(filter),
            this.claimsRepository.getStatsByAssignee(filter),
            this.claimsRepository.getAverageResolutionTimeByPriority(filter),
            this.claimsRepository.getTopClients(filter, limit),
            this.claimsRepository.getClaimsCreatedVsResolved(filter, startDate, endDate)
        ]);

        // Procesa claimsCreatedVsResolved para combinar creados y resueltos por fecha
        const createdMap = new Map();
        const resolvedMap = new Map();
        
        // Verifica si el arreglo no está vacío
        if (claimsCreatedVsResolved && claimsCreatedVsResolved.length > 0) {
            const { created, resolved } = claimsCreatedVsResolved[0];
            
            created.forEach((item: any) => createdMap.set(item._id, item.count));
            resolved.forEach((item: any) => resolvedMap.set(item._id, item.count));
        }

        const dates = new Set([...createdMap.keys(), ...resolvedMap.keys()]);
        const sortedDates = Array.from(dates).sort();

        const createdVsResolved = sortedDates.map(date => ({
            date,
            created: createdMap.get(date) || 0,
            resolved: resolvedMap.get(date) || 0
        }));

        return {
            monthlyStats,
            statsByType,
            statsByStatus,
            statsByArea,
            statsByAssignee,
            avgResolutionTime: avgResolutionTime.map(item => ({
                type: item._id,
                avgDurationHours: (item.avgDuration / (1000 * 60 * 60)).toFixed(2)
            })),
            avgResolutionTimeByPriority: avgResolutionTimeByPriority.map(item => ({
                priority: item._id,
                avgDurationHours: (item.avgDuration / (1000 * 60 * 60)).toFixed(2)
            })),
            topClients,
            createdVsResolved
        };
    }

    // Genera reporte en formato CSV
    async generateCsvReport(): Promise<string> {
        const claims = await this.claimsRepository.findAll();
        if (!claims || claims.length === 0) {
            return '';
        }

        // Encabezados del CSV
        const headers = [
            'ID', 
            'Título', 
            'Descripción', 
            'Estado', 
            'Prioridad', 
            'Criticidad', 
            'Tipo', 
            'Cliente', 
            'Proyecto', 
            'Área', 
            'Asignado a', 
            'Fecha de creación', 
            'Fecha de resolución'
        ];
        
        // Procesa cada reclamo para el CSV
        const rows = claims.map(claim => {
            const clientName = (claim.client as any)?.name || 'Desconocido';
            const projectName = (claim.project as any)?.name || 'Ninguno';
            const areaName = (claim.area as any)?.name || 'Sin área';
            const assignedToName = (claim.assignedTo as any)?.name || 'Sin asignar';

            return [
                claim._id.toString(),
                claim.title,
                claim.description.replace(/(\r\n|\n|\r)/gm, " "), // Elimina saltos de línea para el CSV
                claim.status,
                claim.priority,
                claim.criticality,
                claim.type,
                clientName,
                projectName,
                areaName,
                assignedToName,
                claim.createdAt.toISOString(),
                claim.resolvedAt ? claim.resolvedAt.toISOString() : ''
            ];
        });

        const csvContent = [
            headers.join(','),
            ...rows.map(row => row.map(field => {
                // Escapa comillas y envuelve en comillas
                const stringField = String(field || '');
                return `"${stringField.replace(/"/g, '""')}"`;
            }).join(','))
        ].join('\n');

        return csvContent;
    }
}
