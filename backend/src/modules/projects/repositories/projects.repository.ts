// Importaciones
import { Injectable } from '@nestjs/common';
import { InjectConnection, InjectModel } from '@nestjs/mongoose';
import { Connection, Model } from 'mongoose';
import { BaseRepository } from '../../../common/repositories/base.repository';
import { Project } from '../entities/project.entity';

// Repositorio para operaciones de base de datos de proyectos
@Injectable()
export class ProjectsRepository extends BaseRepository<Project> {
  constructor(
    @InjectModel(Project.name) private readonly projectModel: Model<Project>,
    @InjectConnection() private readonly dbConnection: Connection,
  ) {
    super(projectModel, dbConnection);
  }

  // Obtener todos los proyectos con filtros opcionales
  async findAll(filter: any = {}): Promise<Project[]> {
    // Filtrar por parámetros y excluir eliminados lógicamente
    return this.projectModel
      .find({ ...filter, deletedAt: null })
      .populate('client')
      .exec();
  }

  // Buscar proyectos por ID de cliente
  async findByClientId(clientId: string): Promise<Project[]> {
    // Retorna solo proyectos activos del cliente
    return this.projectModel
      .find({ client: clientId, deletedAt: null })
      .populate('client')
      .exec();
  }
}
