import { Injectable } from '@nestjs/common';
import { ClaimsRepository } from '../../claims/repositories/claims.repository';

@Injectable()
export class GenerateDashboardStatsUseCase {
  constructor(private readonly claimsRepository: ClaimsRepository) {}

  async execute(filter: any = {}, limit: number = 5) {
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
      claimsCreatedVsResolved,
    ] = await Promise.all([
      this.claimsRepository.getClaimsByMonth(filter),
      this.claimsRepository.getStatsByType(filter),
      this.claimsRepository.getStatsByStatus(filter),
      this.claimsRepository.getAverageResolutionTime(filter),
      this.claimsRepository.getStatsByArea(filter),
      this.claimsRepository.getStatsByAssignee(filter),
      this.claimsRepository.getAverageResolutionTimeByPriority(filter),
      this.claimsRepository.getTopClients(filter, limit),
      this.claimsRepository.getClaimsCreatedVsResolved(
        filter,
        startDate,
        endDate,
      ),
    ]);

    const createdMap = new Map();
    const resolvedMap = new Map();

    if (claimsCreatedVsResolved && claimsCreatedVsResolved.length > 0) {
      const { created, resolved } = claimsCreatedVsResolved[0];

      created.forEach((item: any) => createdMap.set(item._id, item.count));
      resolved.forEach((item: any) => resolvedMap.set(item._id, item.count));
    }

    const dates = new Set([...createdMap.keys(), ...resolvedMap.keys()]);
    const sortedDates = Array.from(dates).sort();

    const createdVsResolved = sortedDates.map((date) => ({
      date,
      created: createdMap.get(date) || 0,
      resolved: resolvedMap.get(date) || 0,
    }));

    return {
      monthlyStats,
      statsByType,
      statsByStatus,
      statsByArea,
      statsByAssignee,
      avgResolutionTime: avgResolutionTime.map((item) => ({
        type: item._id,
        avgDurationHours: (item.avgDuration / (1000 * 60 * 60)).toFixed(2),
      })),
      avgResolutionTimeByPriority: avgResolutionTimeByPriority.map((item) => ({
        priority: item._id,
        avgDurationHours: (item.avgDuration / (1000 * 60 * 60)).toFixed(2),
      })),
      topClients,
      createdVsResolved,
    };
  }
}
