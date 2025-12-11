import { IsEnum, IsNotEmpty, IsString, IsOptional, IsMongoId } from 'class-validator';
import { ProjectType } from '../entities/project.entity';

export class CreateProjectDto {
  @IsString()
  @IsNotEmpty()
  name: string;

  @IsEnum(ProjectType)
  @IsNotEmpty()
  type: ProjectType;

  @IsString()
  @IsOptional()
  description?: string;

  @IsMongoId()
  @IsNotEmpty()
  clientId: string;
}
