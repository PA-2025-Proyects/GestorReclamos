import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { BaseEntity } from '../../../common/entities/base.entity';
import { Types } from 'mongoose';

@Schema()
export class Area extends BaseEntity {
  @Prop({ required: true, unique: true })
  name: string;

  @Prop({ required: true, unique: true })
  code: string;

  @Prop()
  description: string;

  @Prop({ default: false })
  isInternal: boolean; // True if it's a sub-area not visible to clients

  @Prop({ type: Types.ObjectId, ref: 'Area', default: null })
  parentArea: Area; // Reference to parent area if this is a sub-area
}

export const AreaSchema = SchemaFactory.createForClass(Area);
