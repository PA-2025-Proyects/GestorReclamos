import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { BaseEntity } from '../../../common/entities/base.entity';
import { Client } from '../../clients/entities/client.entity';
import { Area } from '../../areas/entities/area.entity';
import { User } from '../../users/entities/user.entity';
import { Types } from 'mongoose';

export enum ClaimType {
  TECHNICAL_SUPPORT = 'Technical Support',
  BILLING = 'Billing',
  SALES = 'Sales',
  OTHER = 'Other',
}

export enum ClaimPriority {
  LOW = 'Low',
  MEDIUM = 'Medium',
  HIGH = 'High',
  CRITICAL = 'Critical',
}

export enum ClaimCriticality {
  LOW = 'Low',
  MEDIUM = 'Medium',
  HIGH = 'High',
  SEVERE = 'Severe',
}

export enum ClaimStatus {
  OPEN = 'Open',
  IN_PROGRESS = 'In Progress',
  PENDING = 'Pending',
  RESOLVED = 'Resolved',
  CLOSED = 'Closed',
}

@Schema()
export class Claim extends BaseEntity {
  @Prop({ required: true })
  title: string;

  @Prop({ required: true })
  description: string;

  @Prop({ required: true, enum: ClaimType })
  type: ClaimType;

  @Prop({ required: true, enum: ClaimPriority })
  priority: ClaimPriority;

  @Prop({ required: true, enum: ClaimCriticality })
  criticality: ClaimCriticality;

  @Prop({ required: true, enum: ClaimStatus, default: ClaimStatus.OPEN })
  status: ClaimStatus;

  @Prop({ type: Types.ObjectId, ref: Client.name, required: true })
  client: Client;

  @Prop({ type: String }) // We store projectId as string because it's a subdocument in Client, or we can find it in the Client's array
  projectId: string;

  @Prop({ type: Types.ObjectId, ref: Area.name })
  area: Area;

  @Prop({ type: Types.ObjectId, ref: User.name })
  assignedTo: User;

  @Prop({ type: [String], default: [] })
  attachments: string[]; // URLs or paths to files

  @Prop()
  resolutionSummary: string;

  @Prop({ type: Types.ObjectId, ref: User.name })
  resolvedBy: User;

  @Prop()
  resolvedAt: Date;

  @Prop()
  feedback: string;

  @Prop({ min: 1, max: 5 })
  feedbackRating: number;
}

export const ClaimSchema = SchemaFactory.createForClass(Claim);
