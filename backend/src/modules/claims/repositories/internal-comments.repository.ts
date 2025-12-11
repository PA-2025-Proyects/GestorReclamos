import { Injectable } from '@nestjs/common';
import { InjectConnection, InjectModel } from '@nestjs/mongoose';
import { Connection, Model } from 'mongoose';
import { BaseRepository } from '../../../common/repositories/base.repository';
import { InternalComment } from '../entities/internal-comment.entity';

@Injectable()
export class InternalCommentsRepository extends BaseRepository<InternalComment> {
  constructor(
    @InjectModel(InternalComment.name) private readonly commentModel: Model<InternalComment>,
    @InjectConnection() private readonly dbConnection: Connection,
  ) {
    super(commentModel, dbConnection);
  }

  async findByClaimId(claimId: string): Promise<InternalComment[]> {
    return this.commentModel
      .find({ claim: claimId, deletedAt: null })
      .populate('user', 'name email role')
      .sort({ createdAt: 1 }) // Chronological order
      .exec();
  }
}
