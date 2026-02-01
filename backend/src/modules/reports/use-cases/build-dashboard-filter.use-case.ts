import { Injectable } from '@nestjs/common';
import { Types } from 'mongoose';
import { UserRole } from '../../users/entities/user.entity';

@Injectable()
export class BuildDashboardFilterUseCase {
  async execute(query: any = {}, user: any): Promise<{ filter: any; limit: number }> {
    const filter: any = {};
    const limit = query.limit ? parseInt(query.limit, 10) : 5;

    if (query.startDate || query.endDate) {
      filter.createdAt = {};
      if (query.startDate) filter.createdAt.$gte = new Date(query.startDate);
      if (query.endDate) filter.createdAt.$lte = new Date(query.endDate);
    }

    if (query.type) {
      filter.type = query.type;
    }

    if (user?.role === UserRole.SUPERVISOR) {
      const areaId = user.area?._id || user.area;
      if (areaId) {
        filter.area = new Types.ObjectId(areaId.toString());
      } else {
        filter.area = new Types.ObjectId('000000000000000000000000');
      }
    } else if (query.area) {
      filter.area = new Types.ObjectId(query.area);
    }

    return { filter, limit };
  }
}
