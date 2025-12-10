import { Injectable } from '@nestjs/common';
import { InjectConnection, InjectModel } from '@nestjs/mongoose';
import { Connection, Model, Types } from 'mongoose';
import { BaseRepository } from '../../../common/repositories/base.repository';
import { Claim } from '../entities/claim.entity';

@Injectable()
export class ClaimsRepository extends BaseRepository<Claim> {
  constructor(
    @InjectModel(Claim.name) private readonly claimModel: Model<Claim>,
    @InjectConnection() private readonly dbConnection: Connection,
  ) {
    super(claimModel, dbConnection);
  }

  async getClaimsByClientLastMonth(clientId: string): Promise<Claim[]> {
    const oneMonthAgo = new Date();
    oneMonthAgo.setMonth(oneMonthAgo.getMonth() - 1);
    
    return this.claimModel.find({
        client: new Types.ObjectId(clientId) as any,
        createdAt: { $gte: oneMonthAgo },
        deletedAt: null
    }).exec();
  }

  async getClaimsByMonth(): Promise<any[]> {
     return this.claimModel.aggregate([
         {
             $match: { deletedAt: null }
         },
         {
             $group: {
                 _id: { 
                     month: { $month: "$createdAt" }, 
                     year: { $year: "$createdAt" },
                     status: "$status"
                 },
                 count: { $sum: 1 }
             }
         }
     ]).exec();
  }
}
