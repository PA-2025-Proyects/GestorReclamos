import { Injectable } from '@nestjs/common';
import { ClaimsRepository } from '../claims/repositories/claims.repository';

@Injectable()
export class ReportsService {
    constructor(private readonly claimsRepository: ClaimsRepository) {}

    async getClaimsByClient(clientId: string) {
        return this.claimsRepository.getClaimsByClientLastMonth(clientId);
    }

    async getDashboardStats() {
        const monthlyStats = await this.claimsRepository.getClaimsByMonth();
        // Process data to format it nicely for the frontend if needed
        return {
            monthlyStats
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
