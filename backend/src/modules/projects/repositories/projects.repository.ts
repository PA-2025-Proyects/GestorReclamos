import { Injectable } from '@nestjs/common';
import { InjectConnection, InjectModel } from '@nestjs/mongoose';
import { Connection, Model } from 'mongoose';
import { BaseRepository } from '../../../common/repositories/base.repository';
import { Project } from '../entities/project.entity';

@Injectable()
export class ProjectsRepository extends BaseRepository<Project> {
  constructor(
    @InjectModel(Project.name) private readonly projectModel: Model<Project>,
    @InjectConnection() private readonly dbConnection: Connection,
  ) {
    super(projectModel, dbConnection);
  }

  async findAll(filter: any = {}): Promise<Project[]> {
    return this.projectModel.find({ ...filter, deletedAt: null }).populate('client').exec();
  }

  async findByClientId(clientId: string): Promise<Project[]> {
    return this.projectModel.find({ client: clientId, deletedAt: null }).populate('client').exec();
  }
}
