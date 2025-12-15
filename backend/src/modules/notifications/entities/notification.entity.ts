import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';
import { User } from '../../users/entities/user.entity';

export type NotificationDocument = Notification & Document;

@Schema({ timestamps: true })
export class Notification {
  @Prop({ type: Types.ObjectId, ref: 'User', required: true })
  userId: User | Types.ObjectId;

  @Prop({ required: true })
  title: string;

  @Prop({ required: true })
  message: string;

  @Prop({ default: 'INFO' }) // TIPOS: INFO, WARNING, SUCCESS, ERROR
  type: string;

  @Prop({ default: false })
  isRead: boolean;

  @Prop()
  relatedEntityId?: string;
}

export const NotificationSchema = SchemaFactory.createForClass(Notification);
