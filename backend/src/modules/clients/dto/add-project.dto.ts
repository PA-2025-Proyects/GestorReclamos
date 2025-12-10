import { IsEnum, IsNotEmpty, IsOptional, IsString, IsBoolean } from 'class-validator';
import { ProjectType } from '../entities/project.entity';

export class AddProjectDto {
  @IsString()
  @IsNotEmpty()
  name: string;

  @IsEnum(ProjectType)
  @IsNotEmpty()
  type: ProjectType;

  @IsString()
  @IsOptional()
  description?: string;
  
  @IsBoolean()
  @IsOptional()
  isActive?: boolean;
}
