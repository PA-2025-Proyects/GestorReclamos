import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { BaseEntity } from '../../../common/entities/base.entity';
import { Project, ProjectSchema } from './project.entity';

@Schema()
export class Client extends BaseEntity {
  @Prop({ required: true })
  name: string;

  @Prop({ required: true, unique: true })
  email: string;

  @Prop()
  phone: string;

  @Prop({ type: [ProjectSchema], default: [] })
  projects: Project[];
}

export const ClientSchema = SchemaFactory.createForClass(Client);
