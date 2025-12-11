import { IsEnum, IsNotEmpty, IsOptional, IsString, IsArray, IsMongoId } from 'class-validator';
import { ClaimType, ClaimPriority, ClaimCriticality } from '../entities/claim.entity';

export class CreateClaimDto {
  @IsString()
  @IsNotEmpty()
  title: string;

  @IsString()
  @IsNotEmpty()
  description: string;

  @IsEnum(ClaimType)
  @IsNotEmpty()
  type: ClaimType;

  @IsEnum(ClaimPriority)
  @IsNotEmpty()
  priority: ClaimPriority;

  @IsEnum(ClaimCriticality)
  @IsNotEmpty()
  criticality: ClaimCriticality;

  @IsString()
  @IsMongoId()
  clientId: string;

  @IsString()
  @IsMongoId()
  @IsNotEmpty()
  projectId: string;

  @IsString()
  @IsOptional()
  areaId?: string;
  
  @IsArray()
  @IsOptional()
  attachments?: string[];
}
