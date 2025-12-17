// Importaciones
import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { BaseEntity } from '../../../common/entities/base.entity';
import { Area } from '../../areas/entities/area.entity';
import { User } from '../../users/entities/user.entity';
import { Types } from 'mongoose';

// Enumeración de tipos de reclamo
export enum ClaimType {
  TECHNICAL_SUPPORT = 'Soporte Técnico',
  BILLING = 'Facturación',
  SALES = 'Ventas',
  OTHER = 'Otro',
}

// Enumeración de prioridades de reclamo
export enum ClaimPriority {
  UNASSIGNED = 'Sin Asignar',
  LOW = 'Baja',
  MEDIUM = 'Media',
  HIGH = 'Alta',
  CRITICAL = 'Crítica',
}

// Enumeración de niveles de criticidad
export enum ClaimCriticality {
  LOW = 'Baja',
  MEDIUM = 'Media',
  HIGH = 'Alta',
  SEVERE = 'Severa',
}

// Enumeración de estados de reclamo
export enum ClaimStatus {
  PENDING = 'Pendiente',
  IN_PROCESS = 'En Proceso',
  RESOLVED = 'Resuelto',
}

// Entidad de reclamo que extiende BaseEntity
@Schema()
export class Claim extends BaseEntity {
  // Título del reclamo (obligatorio)
  @Prop({ required: true })
  title: string;

  // Descripción detallada del reclamo (obligatoria)
  @Prop({ required: true })
  description: string;

  // Tipo de reclamo (obligatorio, ver enum ClaimType)
  @Prop({ required: true, enum: ClaimType })
  type: ClaimType;

  // Prioridad del reclamo (obligatoria, ver enum ClaimPriority)
  @Prop({ required: true, enum: ClaimPriority })
  priority: ClaimPriority;

  // Nivel de criticidad del reclamo (obligatorio, ver enum ClaimCriticality)
  @Prop({ required: true, enum: ClaimCriticality })
  criticality: ClaimCriticality;

  // Estado actual del reclamo (obligatorio, por defecto 'Pendiente')
  @Prop({ required: true, enum: ClaimStatus, default: ClaimStatus.PENDING })
  status: ClaimStatus;

  // Referencia al cliente que creó el reclamo (obligatorio)
  @Prop({ type: Types.ObjectId, ref: User.name, required: true })
  client: User;

  // Referencia al proyecto relacionado (obligatorio)
  @Prop({ type: Types.ObjectId, ref: 'Project', required: true })
  project: Types.ObjectId;

  // Área responsable de atender el reclamo
  @Prop({ type: Types.ObjectId, ref: Area.name })
  area: Area;

  // Usuario asignado para atender el reclamo
  @Prop({ type: Types.ObjectId, ref: User.name })
  assignedTo: User;

  // URLs o rutas a archivos adjuntos
  @Prop({ type: [String], default: [] })
  attachments: string[];

  // Resumen de la resolución del reclamo
  @Prop()
  resolutionSummary: string;

  // Usuario que resolvió el reclamo
  @Prop({ type: Types.ObjectId, ref: User.name })
  resolvedBy: User;

  // Fecha en que se resolvió el reclamo
  @Prop()
  resolvedAt: Date;

  // Comentario de retroalimentación del cliente
  @Prop()
  feedback: string;

  // Calificación de 1 a 5 estrellas del servicio
  @Prop({ min: 1, max: 5 })
  feedbackRating: number;
}

export const ClaimSchema = SchemaFactory.createForClass(Claim);
