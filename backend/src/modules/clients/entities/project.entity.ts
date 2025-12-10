import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export enum ProjectType {
  SOFTWARE_DEVELOPMENT = 'Software Development',
  MARKETING_CAMPAIGN = 'Marketing Campaign',
  CONSULTING = 'Consulting',
  OTHER = 'Other',
}

@Schema()
export class Project extends Document {
  @Prop({ required: true })
  name: string;

  @Prop({ required: true, enum: ProjectType })
  type: ProjectType;

  @Prop()
  description: string;

  @Prop({ default: true })
  isActive: boolean;
}

export const ProjectSchema = SchemaFactory.createForClass(Project);
