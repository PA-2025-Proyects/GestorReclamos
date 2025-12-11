import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectConnection, InjectModel } from '@nestjs/mongoose';
import { Connection, Model } from 'mongoose';
import { BaseRepository } from '../../../common/repositories/base.repository';
import { User } from '../entities/user.entity';

@Injectable()
export class UsersRepository extends BaseRepository<User> {
  constructor(
    @InjectModel(User.name) private readonly userModel: Model<User>,
    @InjectConnection() private readonly dbConnection: Connection,
  ) {
    super(userModel, dbConnection);
  }

  async findAll(filter: any = {}): Promise<User[]> {
    return this.userModel.find({ ...filter, deletedAt: null }).populate('area').exec();
  }

  async findById(id: string): Promise<User> {
      const entity = await this.userModel.findOne({ _id: id, deletedAt: null }).populate('area').exec();
      if (!entity) {
        throw new NotFoundException('Entity not found');
      }
      return entity;
  }
}
