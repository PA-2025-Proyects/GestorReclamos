import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { BaseEntity } from '../../../common/entities/base.entity';
import { Area } from '../../areas/entities/area.entity';
import { Types } from 'mongoose';

// Roles de usuario
export enum UserRole {
  ADMIN = 'Admin',
  AGENT = 'Agent',
  SUPERVISOR = 'Supervisor',
  CLIENT = 'Client',
}

@Schema()
export class User extends BaseEntity {
  // Nombre completo
  @Prop({ required: true })
  name: string;

  // Email (único)
  @Prop({ required: true, unique: true })
  email: string;

  // Contraseña
  @Prop({ required: true })
  password: string;

  // Rol del usuario
  @Prop({ required: true, enum: UserRole, default: UserRole.AGENT })
  role: UserRole;

  // Área del usuario
  @Prop({ type: Types.ObjectId, ref: Area.name })
  area: Area;

  // Teléfono
  @Prop()
  phone: string;
}

// Esquema de Mongoose
export const UserSchema = SchemaFactory.createForClass(User);
