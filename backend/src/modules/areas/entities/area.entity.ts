import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { BaseEntity } from '../../../common/entities/base.entity';

@Schema()
export class Area extends BaseEntity {
  @Prop({ required: true, unique: true })
  name: string;

  @Prop()
  description: string;
}

export const AreaSchema = SchemaFactory.createForClass(Area);
