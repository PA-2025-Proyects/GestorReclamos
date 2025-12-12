import { Injectable, Logger } from '@nestjs/common';
import { ClaimsRepository } from '../claims/repositories/claims.repository';
import { Cron, CronExpression } from '@nestjs/schedule';
import { NotificationsService } from '../notifications/notifications.service';

@Injectable()
export class ReportsService {
    private readonly logger = new Logger(ReportsService.name);

    constructor(
        private readonly claimsRepository: ClaimsRepository,
        private readonly notificationsService: NotificationsService,
    ) {}

    @Cron(CronExpression.EVERY_WEEK)
    async handleWeeklyReport() {
        this.logger.log('Running weekly report job...');
        const stats = await this.getDashboardStats();
        
        // Convert stats to a readable string (simplified for email)
        const reportContent = JSON.stringify(stats, null, 2);
        
        // Send email to admin (simulated)
        await this.notificationsService.sendEmail(
            'admin@company.com',
            'Weekly Claims Report',
            `Here is the weekly report summary:\n\n${reportContent}`
        );
    }

    async getClaimsByClient(clientId: string) {
        return this.claimsRepository.getClaimsByClientLastMonth(clientId);
    }

    async getDashboardStats(filter: any = {}) {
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
            this.claimsRepository.getTopClients(filter),
            this.claimsRepository.getClaimsCreatedVsResolvedLast30Days(filter)
        ]);

        // Process claimsCreatedVsResolved to merge created and resolved by date
        const createdMap = new Map();
        const resolvedMap = new Map();
        
        // Check if array is not empty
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

    async generateCsvReport(): Promise<string> {
        const claims = await this.claimsRepository.findAll();
        if (!claims || claims.length === 0) {
            return '';
        }

        const headers = [
            'ID', 
            'Title', 
            'Description', 
            'Status', 
            'Priority', 
            'Criticality', 
            'Type', 
            'Client', 
            'Project', 
            'Area', 
            'Assigned To', 
            'Created At', 
            'Resolved At'
        ];
        
        const rows = claims.map(claim => {
            const clientName = (claim.client as any)?.name || 'Unknown';
            const projectName = (claim.project as any)?.name || 'None';
            const areaName = (claim.area as any)?.name || 'None';
            const assignedToName = (claim.assignedTo as any)?.name || 'Unassigned';

            return [
                claim._id.toString(),
                claim.title,
                claim.description.replace(/(\r\n|\n|\r)/gm, " "), // Remove newlines for CSV safety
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
                // Escape quotes and wrap in quotes
                const stringField = String(field || '');
                return `"${stringField.replace(/"/g, '""')}"`;
            }).join(','))
        ].join('\n');

        return csvContent;
    }
}
