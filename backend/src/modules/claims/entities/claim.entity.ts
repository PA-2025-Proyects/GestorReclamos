import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { BaseEntity } from '../../../common/entities/base.entity';
import { Area } from '../../areas/entities/area.entity';
import { User } from '../../users/entities/user.entity';
import { Types } from 'mongoose';

export enum ClaimType {
  TECHNICAL_SUPPORT = 'Soporte Técnico',
  BILLING = 'Facturación',
  SALES = 'Ventas',
  OTHER = 'Otro',
}

export enum ClaimPriority {
  LOW = 'Baja',
  MEDIUM = 'Media',
  HIGH = 'Alta',
  CRITICAL = 'Crítica',
}

export enum ClaimCriticality {
  LOW = 'Baja',
  MEDIUM = 'Media',
  HIGH = 'Alta',
  SEVERE = 'Severa',
}

export enum ClaimStatus {
  PENDING = 'Pendiente',
  IN_PROCESS = 'En Proceso',
  RESOLVED = 'Resuelto',
}

@Schema()
export class Claim extends BaseEntity {
  @Prop({ required: true })
  title: string;

  @Prop({ required: true })
  description: string;

  @Prop({ required: true, enum: ClaimType })
  type: ClaimType;

  @Prop({ required: true, enum: ClaimPriority })
  priority: ClaimPriority;

  @Prop({ required: true, enum: ClaimCriticality })
  criticality: ClaimCriticality;

  @Prop({ required: true, enum: ClaimStatus, default: ClaimStatus.PENDING })
  status: ClaimStatus;

  @Prop({ type: Types.ObjectId, ref: User.name, required: true })
  client: User;

  @Prop({ type: Types.ObjectId, ref: 'Project', required: true })
  project: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: Area.name })
  area: Area;

  @Prop({ type: Types.ObjectId, ref: User.name })
  assignedTo: User;

  @Prop({ type: [String], default: [] })
  attachments: string[]; // URLs or paths to files

  @Prop()
  resolutionSummary: string;

  @Prop({ type: Types.ObjectId, ref: User.name })
  resolvedBy: User;

  @Prop()
  resolvedAt: Date;

  @Prop()
  feedback: string;

  @Prop({ min: 1, max: 5 })
  feedbackRating: number;
}

export const ClaimSchema = SchemaFactory.createForClass(Claim);
