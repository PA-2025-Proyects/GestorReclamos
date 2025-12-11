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

    async getDashboardStats() {
        const [monthlyStats, statsByType, statsByStatus, avgResolutionTime, statsByArea, statsByAssignee] = await Promise.all([
            this.claimsRepository.getClaimsByMonth(),
            this.claimsRepository.getStatsByType(),
            this.claimsRepository.getStatsByStatus(),
            this.claimsRepository.getAverageResolutionTime(),
            this.claimsRepository.getStatsByArea(),
            this.claimsRepository.getStatsByAssignee(),
        ]);

        return {
            monthlyStats,
            statsByType,
            statsByStatus,
            statsByArea,
            statsByAssignee,
            avgResolutionTime: avgResolutionTime.map(item => ({
                type: item._id,
                avgDurationHours: (item.avgDuration / (1000 * 60 * 60)).toFixed(2)
            }))
        };
    }

    async generateCsvReport(): Promise<string> {
        const claims = await this.claimsRepository.findAll();
        if (!claims || claims.length === 0) {
            return '';
        }

        const headers = ['ID', 'Title', 'Status', 'Priority', 'Type', 'Created At'];
        const rows = claims.map(claim => [
            claim._id.toString(),
            claim.title,
            claim.status,
            claim.priority,
            claim.type,
            claim.createdAt.toISOString()
        ]);

        const csvContent = [
            headers.join(','),
            ...rows.map(row => row.map(field => `"${field}"`).join(','))
        ].join('\n');

        return csvContent;
    }
}
