// Importaciones
import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectConnection, InjectModel } from '@nestjs/mongoose';
import { Connection, Model, Types, ClientSession } from 'mongoose';
import { BaseRepository } from '../../../common/repositories/base.repository';
import { Claim } from '../entities/claim.entity';

// Repositorio para operaciones de base de datos de reclamos
@Injectable()
export class ClaimsRepository extends BaseRepository<Claim> {
  constructor(
    @InjectModel(Claim.name) private readonly claimModel: Model<Claim>,
    @InjectConnection() private readonly dbConnection: Connection,
  ) {
    super(claimModel, dbConnection);
  }

  async withTransaction<T>(fn: (session: ClientSession) => Promise<T>): Promise<T> {
    const session = await this.startSession();
    session.startTransaction();
    try {
      const result = await fn(session);
      await session.commitTransaction();
      return result;
    } catch (error) {
      await session.abortTransaction();
      throw error;
    } finally {
      await session.endSession();
    }
  }

  // Buscar reclamo por ID con relaciones pobladas
  async findById(id: string): Promise<Claim> {
    const entity = await this.claimModel
      .findById(id)
      .populate('client')
      .populate('project')
      .populate({
        path: 'area',
        populate: { path: 'parentArea' },
      })
      .populate('assignedTo')
      .populate('resolvedBy')
      .exec();

    if (!entity || entity.deletedAt) {
      throw new NotFoundException('Claim not found');
    }
    return entity;
  }

  // Obtener todos los reclamos con filtros y ordenación
  async findAll(
    filter: any = {},
    sort: any = { createdAt: 1 },
  ): Promise<Claim[]> {
    return this.claimModel
      .find({ ...filter, deletedAt: null })
      .populate('client')
      .populate('project')
      .populate({
        path: 'area',
        populate: { path: 'parentArea' },
      })
      .populate('assignedTo')
      .populate('resolvedBy')
      .sort(sort)
      .exec();
  }

  // Obtener reclamos de un cliente del último mes
  async getClaimsByClientLastMonth(clientId: string): Promise<Claim[]> {
    const oneMonthAgo = new Date();
    oneMonthAgo.setMonth(oneMonthAgo.getMonth() - 1);

    return this.claimModel
      .find({
        client: new Types.ObjectId(clientId) as any,
        createdAt: { $gte: oneMonthAgo },
        deletedAt: null,
      })
      .exec();
  }

  // Obtener estadísticas de reclamos por mes
  async getClaimsByMonth(filter: any = {}): Promise<any[]> {
    return this.claimModel
      .aggregate([
        {
          $match: { deletedAt: null, ...filter },
        },
        {
          $group: {
            _id: {
              month: { $month: '$createdAt' },
              year: { $year: '$createdAt' },
              status: '$status',
            },
            count: { $sum: 1 },
          },
        },
      ])
      .exec();
  }

  // Obtener estadísticas de reclamos por tipo
  async getStatsByType(filter: any = {}): Promise<any[]> {
    return this.claimModel
      .aggregate([
        { $match: { deletedAt: null, ...filter } },
        { $group: { _id: '$type', count: { $sum: 1 } } },
      ])
      .exec();
  }

  // Obtener estadísticas de reclamos por estado
  async getStatsByStatus(filter: any = {}): Promise<any[]> {
    return this.claimModel
      .aggregate([
        { $match: { deletedAt: null, ...filter } },
        { $group: { _id: '$status', count: { $sum: 1 } } },
      ])
      .exec();
  }

  // Obtener estadísticas de reclamos por área
  async getStatsByArea(filter: any = {}): Promise<any[]> {
    return this.claimModel
      .aggregate([
        { $match: { deletedAt: null, area: { $ne: null }, ...filter } },
        {
          $lookup: {
            from: 'areas',
            localField: 'area',
            foreignField: '_id',
            as: 'areaDetails',
          },
        },
        { $unwind: '$areaDetails' },
        { $group: { _id: '$areaDetails.name', count: { $sum: 1 } } },
      ])
      .exec();
  }

  // Obtener estadísticas de reclamos por asignado
  async getStatsByAssignee(filter: any = {}): Promise<any[]> {
    return this.claimModel
      .aggregate([
        { $match: { deletedAt: null, assignedTo: { $ne: null }, ...filter } },
        {
          $lookup: {
            from: 'users',
            localField: 'assignedTo',
            foreignField: '_id',
            as: 'assigneeDetails',
          },
        },
        { $unwind: '$assigneeDetails' },
        { $group: { _id: '$assigneeDetails.name', count: { $sum: 1 } } },
      ])
      .exec();
  }

  // Obtener tiempo promedio de resolución de reclamos
  async getAverageResolutionTime(filter: any = {}): Promise<any[]> {
    return this.claimModel
      .aggregate([
        {
          $match: {
            deletedAt: null,
            resolvedAt: { $exists: true, $ne: null },
            ...filter,
          },
        },
        {
          $project: {
            type: 1,
            duration: { $subtract: ['$resolvedAt', '$createdAt'] },
          },
        },
        {
          $group: {
            _id: '$type',
            avgDuration: { $avg: '$duration' },
          },
        },
      ])
      .exec();
  }

  // Obtener tiempo promedio de resolución por prioridad
  async getAverageResolutionTimeByPriority(filter: any = {}): Promise<any[]> {
    return this.claimModel
      .aggregate([
        {
          $match: {
            deletedAt: null,
            resolvedAt: { $exists: true, $ne: null },
            ...filter,
          },
        },
        {
          $project: {
            priority: 1,
            duration: { $subtract: ['$resolvedAt', '$createdAt'] },
          },
        },
        {
          $group: {
            _id: '$priority',
            avgDuration: { $avg: '$duration' },
          },
        },
      ])
      .exec();
  }

  // Obtener los 5 clientes con más reclamos
  async getTopClients(filter: any = {}, limit: number = 5): Promise<any[]> {
    return this.claimModel
      .aggregate([
        { $match: { deletedAt: null, ...filter } },
        { $group: { _id: '$client', count: { $sum: 1 } } },
        { $sort: { count: -1 } },
        { $limit: limit },
        {
          $lookup: {
            from: 'users',
            localField: '_id',
            foreignField: '_id',
            as: 'clientDetails',
          },
        },
        { $unwind: '$clientDetails' },
        { $project: { _id: 0, name: '$clientDetails.name', count: 1 } },
      ])
      .exec();
  }

  // Obtener comparativa de reclamos creados vs resueltos
  async getClaimsCreatedVsResolved(
    filter: any = {},
    startDate?: Date,
    endDate?: Date,
  ): Promise<any[]> {
    // Si no se proporcionan fechas, usar últimos 30 días por defecto
    if (!startDate) {
      startDate = new Date();
      startDate.setDate(startDate.getDate() - 30);
    }
    if (!endDate) {
      endDate = new Date();
    }

    // Asegurar que las fechas cubran todo el día
    const start = new Date(startDate);
    start.setHours(0, 0, 0, 0);

    const end = new Date(endDate);
    end.setHours(23, 59, 59, 999);

    // Excluir createdAt del filtro general para manejarlo con la lógica OR
    const { createdAt, ...otherFilters } = filter;

    return this.claimModel
      .aggregate([
        {
          $match: {
            deletedAt: null,
            ...otherFilters,
            $or: [
              { createdAt: { $gte: start, $lte: end } },
              { resolvedAt: { $gte: start, $lte: end } },
            ],
          },
        },
        {
          $facet: {
            created: [
              { $match: { createdAt: { $gte: start, $lte: end } } },
              {
                $group: {
                  _id: {
                    $dateToString: { format: '%Y-%m-%d', date: '$createdAt' },
                  },
                  count: { $sum: 1 },
                },
              },
            ],
            resolved: [
              { $match: { resolvedAt: { $gte: start, $lte: end } } },
              {
                $group: {
                  _id: {
                    $dateToString: { format: '%Y-%m-%d', date: '$resolvedAt' },
                  },
                  count: { $sum: 1 },
                },
              },
            ],
          },
        },
      ])
      .exec();
  }
}
