import { IsEnum, IsNotEmpty, IsOptional, IsString, IsArray } from 'class-validator';
import { ClaimType, ClaimPriority } from '../entities/claim.entity';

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

  @IsString()
  @IsNotEmpty()
  clientId: string;

  @IsString()
  @IsOptional()
  projectId?: string;

  @IsString()
  @IsOptional()
  areaId?: string;
  
  @IsArray()
  @IsOptional()
  attachments?: string[];
}
