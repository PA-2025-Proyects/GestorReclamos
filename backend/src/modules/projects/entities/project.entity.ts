import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { BaseEntity } from '../../../common/entities/base.entity';
import { User } from '../../users/entities/user.entity';
import { Types } from 'mongoose';

export enum ProjectType {
  SOFTWARE_DEV = 'Software Development',
  MARKETING = 'Marketing Campaign',
  CONSULTING = 'Consulting',
  OTHER = 'Other',
}

@Schema()
export class Project extends BaseEntity {
  @Prop({ required: true })
  name: string;

  @Prop({ required: true, enum: ProjectType })
  type: ProjectType;

  @Prop()
  description: string;

  @Prop({ type: Types.ObjectId, ref: User.name, required: true })
  client: User;
}

export const ProjectSchema = SchemaFactory.createForClass(Project);
