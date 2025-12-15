import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { BaseEntity } from '../../../common/entities/base.entity';
import { Types } from 'mongoose';

@Schema()
export class Area extends BaseEntity {
  // Nombre del área
  @Prop({ required: true, unique: true })
  name: string;

  // Código único del área
  @Prop({ required: true, unique: true })
  code: string;

  // Descripción del área
  @Prop()
  description: string;

  // Indica si es un área interna (no visible para clientes)
  @Prop({ default: false })
  isInternal: boolean;

  // Área padre (si es un sub-área)
  @Prop({ type: Types.ObjectId, ref: 'Area', default: null })
  parentArea: Area;
}

// Esquema de Mongoose
export const AreaSchema = SchemaFactory.createForClass(Area);
