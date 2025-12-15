import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { BaseEntity } from '../../../common/entities/base.entity';
import { User } from '../../users/entities/user.entity';
import { Types } from 'mongoose';

// Tipos de proyecto disponibles
export enum ProjectType {
  SOFTWARE_DEV = 'Software Development',
  MARKETING = 'Marketing Campaign',
  CONSULTING = 'Consulting',
  OTHER = 'Other',
}

@Schema()
export class Project extends BaseEntity {
  // Nombre
  @Prop({ required: true })
  name: string;

  // Tipo
  @Prop({ required: true, enum: ProjectType })
  type: ProjectType;

  // Descripción
  @Prop()
  description: string;

  // Cliente
  @Prop({ type: Types.ObjectId, ref: User.name, required: true })
  client: User;
}

// Esquema de Mongoose
export const ProjectSchema = SchemaFactory.createForClass(Project);
