import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { BaseEntity } from '../../../common/entities/base.entity';
import { Claim } from './claim.entity';
import { User } from '../../users/entities/user.entity';
import { Types } from 'mongoose';

@Schema()
export class InternalComment extends BaseEntity {
  @Prop({ type: Types.ObjectId, ref: 'Claim', required: true })
  claim: Claim;

  @Prop({ type: Types.ObjectId, ref: 'User', required: true })
  user: User; // Empleado que escribió el comentario

  @Prop({ required: true })
  message: string;
  
  @Prop({ type: [String], default: [] })
  attachments: string[]; // Archivos adjuntos opcionales
}

export const InternalCommentSchema = SchemaFactory.createForClass(InternalComment);
