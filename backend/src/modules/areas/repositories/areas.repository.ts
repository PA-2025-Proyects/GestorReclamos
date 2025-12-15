// Importaciones
import { Injectable } from '@nestjs/common';
import { InjectConnection, InjectModel } from '@nestjs/mongoose';
import { Connection, Model } from 'mongoose';
import { BaseRepository } from '../../../common/repositories/base.repository';
import { Area } from '../entities/area.entity';

// Repositorio para operaciones de base de datos de áreas
@Injectable()
export class AreasRepository extends BaseRepository<Area> {
  constructor(
    @InjectModel(Area.name) private readonly areaModel: Model<Area>,
    @InjectConnection() private readonly dbConnection: Connection,
  ) {
    super(areaModel, dbConnection);
  }

  // Buscar áreas públicas (no internas y no eliminadas)
  async findPublicAreas(): Promise<Area[]> {
    return this.areaModel.find({ isInternal: false, deletedAt: null }).exec();
  }

  // Buscar subáreas de un área padre
  async findSubAreas(parentId: string): Promise<Area[]> {
      return this.areaModel.find({ parentArea: parentId, deletedAt: null }).exec();
  }
}
