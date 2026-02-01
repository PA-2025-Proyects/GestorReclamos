import { Injectable } from '@nestjs/common';
import { InjectConnection, InjectModel } from '@nestjs/mongoose';
import { Connection, Model, Types } from 'mongoose';
import { BaseRepository } from '../../../common/repositories/base.repository';
import { ClaimHistory } from '../entities/claim-history.entity';

@Injectable()
export class ClaimHistoryRepository extends BaseRepository<ClaimHistory> {
  constructor(
    @InjectModel(ClaimHistory.name)
    private readonly historyModel: Model<ClaimHistory>,
    @InjectConnection() private readonly dbConnection: Connection,
  ) {
    super(historyModel, dbConnection);
  }

  async findByClaimId(claimId: string): Promise<ClaimHistory[]> {
    return this.historyModel
      .find({ claim: new Types.ObjectId(claimId) } as any)
      .sort({ createdAt: 1 })
      .populate('performedBy')
      .populate('previousArea')
      .populate('newArea')
      .populate('previousAssignee')
      .populate('newAssignee')
      .exec();
  }
}
