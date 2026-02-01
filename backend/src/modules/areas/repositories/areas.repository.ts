// Importaciones
import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectConnection, InjectModel } from '@nestjs/mongoose';
import { Connection, Model } from 'mongoose';
import { BaseRepository } from '../../../common/repositories/base.repository';
import { Area } from '../entities/area.entity';
import { CreateAreaDto } from '../dto/create-area.dto';

// Repositorio para operaciones de base de datos de áreas
@Injectable()
export class AreasRepository extends BaseRepository<Area> {
  constructor(
    @InjectModel(Area.name) private readonly areaModel: Model<Area>,
    @InjectConnection() private readonly dbConnection: Connection,
  ) {
    super(areaModel, dbConnection);
  }

  async createOrRestoreUnique(createAreaDto: CreateAreaDto): Promise<Area> {
    try {
      const existingArea = await this.findOneWithDeleted({
        $or: [{ code: createAreaDto.code }, { name: createAreaDto.name }],
      });
      if ((existingArea as any).deletedAt) {
        await this.restore(existingArea._id.toString());
        return this.update(existingArea._id.toString(), createAreaDto);
      }
      throw new ConflictException('Area with this name or code already exists');
    } catch (error) {
      if (error instanceof NotFoundException) {
        return this.create(createAreaDto);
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
    return this.areaModel
      .find({ parentArea: parentId, deletedAt: null })
      .exec();
  }
}
