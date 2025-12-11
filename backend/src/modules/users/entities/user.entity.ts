import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { BaseEntity } from '../../../common/entities/base.entity';
import { Area } from '../../areas/entities/area.entity';
import { Types } from 'mongoose';

export enum UserRole {
  ADMIN = 'Admin',
  AGENT = 'Agent',
  SUPERVISOR = 'Supervisor',
  CLIENT = 'Client',
}

@Schema()
export class User extends BaseEntity {
  @Prop({ required: true })
  name: string;

  @Prop({ required: true, unique: true })
  email: string;

  @Prop({ required: true })
  password: string;

  @Prop({ required: true, enum: UserRole, default: UserRole.AGENT })
  role: UserRole;

  @Prop({ type: Types.ObjectId, ref: Area.name })
  area: Area;

  @Prop()
  phone: string;
}

export const UserSchema = SchemaFactory.createForClass(User);
