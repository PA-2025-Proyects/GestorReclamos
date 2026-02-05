// Importaciones
import { Injectable, ConflictException, NotFoundException } from '@nestjs/common';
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

  // Crear área o restaurar si existía eliminada
  async createOrRestoreUnique(dto: any): Promise<Area> {
    try {
      const existing = await this.findOneWithDeleted({
        $or: [{ name: dto.name }, { code: dto.code }],
      });
      if ((existing as any).deletedAt) {
        await this.restore(existing._id.toString());
        return this.update(existing._id.toString(), dto as any);
      }
      throw new ConflictException('Área existente');
    } catch (error) {
      if (error instanceof NotFoundException) {
        return this.create(dto as any);
      }
      throw error;
    }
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
