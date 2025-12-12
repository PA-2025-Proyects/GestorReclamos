import { Model, UpdateQuery, SaveOptions, Connection, ClientSession, Types } from 'mongoose';
import { BaseEntity } from '../entities/base.entity';
import { NotFoundException } from '@nestjs/common';

export abstract class BaseRepository<T extends BaseEntity> {
  constructor(
    protected readonly model: Model<T>,
    protected readonly connection: Connection,
  ) {}

  async create(doc: Partial<T> | any, session?: ClientSession): Promise<T> {
    const createdEntity = new this.model(doc);
    const saveOptions: SaveOptions = session ? { session } : {};
    return createdEntity.save(saveOptions);
  }

  async findOneOptional(filter: any): Promise<T | null> {
    return this.model.findOne({ ...filter, deletedAt: null }).exec();
  }

  async findOne(filter: any): Promise<T> {
    const entity = await this.model.findOne({ ...filter, deletedAt: null }).exec();
    if (!entity) {
      throw new NotFoundException('Entity not found');
    }
    return entity;
  }

  async findById(id: string): Promise<T> {
      return this.findOne({ _id: id });
  }
  
  async findOneWithDeleted(filter: any): Promise<T> {
      const entity = await this.model.findOne(filter).exec();
       if (!entity) {
        throw new NotFoundException('Entity not found');
      }
      return entity;
  }

  async findAll(filter: any = {}): Promise<T[]> {
    return this.model.find({ ...filter, deletedAt: null }).exec();
  }

  async update(id: string, updateDto: UpdateQuery<T>, session?: ClientSession): Promise<T> {
    const options = { new: true, session };
    const updated = await this.model
      .findOneAndUpdate({ _id: id, deletedAt: null }, updateDto, options)
      .exec();
      
    if (!updated) {
        throw new NotFoundException('Entity not found or deleted');
    }
    return updated;
  }

  async softDelete(id: string, session?: ClientSession): Promise<T> {
    return this.update(id, { deletedAt: new Date() } as any, session);
  }
  
  async restore(id: string, session?: ClientSession): Promise<T> {
      const options = { new: true, session };
      const restored = await this.model.findOneAndUpdate(
          { _id: id }, 
          { deletedAt: null } as any, 
          options
      ).exec();
       if (!restored) {
        throw new NotFoundException('Entity not found');
      }
      return restored;
  }

  async startSession(): Promise<ClientSession> {
    return this.connection.startSession();
  }
}
