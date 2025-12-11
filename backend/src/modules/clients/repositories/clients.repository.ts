import { Injectable } from '@nestjs/common';
import { InjectConnection, InjectModel } from '@nestjs/mongoose';
import { Connection, Model } from 'mongoose';
import { BaseRepository } from '../../../common/repositories/base.repository';
import { Client } from '../entities/client.entity';

@Injectable()
export class ClientsRepository extends BaseRepository<Client> {
  constructor(
    @InjectModel(Client.name) private readonly clientModel: Model<Client>,
    @InjectConnection() private readonly dbConnection: Connection,
  ) {
    super(clientModel, dbConnection);
  }

  async findByEmail(email: string): Promise<Client | null> {
    return this.clientModel.findOne({ email, deletedAt: null }).exec();
  }
}
