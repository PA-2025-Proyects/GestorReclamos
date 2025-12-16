import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { BaseEntity } from '../../../common/entities/base.entity';
import { Claim } from './claim.entity';
import { User } from '../../users/entities/user.entity';
import { Area } from '../../areas/entities/area.entity';
import { Types } from 'mongoose';

export enum HistoryAction {
  CREATED = 'Creado',
  STATUS_CHANGED = 'Estado Cambiado',
  ASSIGNED = 'Asignado',
  REASSIGNED = 'Reasignado',
  AREA_CHANGED = 'Área Cambiada',
  COMMENT_ADDED = 'Comentario Agregado',
  FEEDBACK_ADDED = 'Retroalimentación Agregada',
  RESOLVED = 'Resuelto',
}

@Schema()
export class ClaimHistory extends BaseEntity {
  @Prop({ type: Types.ObjectId, ref: Claim.name, required: true })
  claim: Claim;

  @Prop({ required: true, enum: HistoryAction })
  action: HistoryAction;

  @Prop()
  description: string;

  @Prop({ type: Types.ObjectId, ref: User.name })
  performedBy: User; // Usuario que realizó la acción

  @Prop({ type: Types.ObjectId, ref: Area.name })
  previousArea: Area;

  @Prop({ type: Types.ObjectId, ref: Area.name })
  newArea: Area;
  
  @Prop({ type: Types.ObjectId, ref: User.name })
  previousAssignee: User;

  @Prop({ type: Types.ObjectId, ref: User.name })
  newAssignee: User;
  
  @Prop()
  previousStatus: string;

  @Prop()
  newStatus: string;
}

export const ClaimHistorySchema = SchemaFactory.createForClass(ClaimHistory);
