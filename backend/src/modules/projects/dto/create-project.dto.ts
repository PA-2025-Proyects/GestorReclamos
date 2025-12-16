// Importaciones
import { IsEnum, IsNotEmpty, IsString, IsOptional, IsMongoId } from 'class-validator';
import { ProjectType } from '../entities/project.entity';

// DTO para crear un proyecto
export class CreateProjectDto {
  // Nombre del proyecto
  @IsString()
  @IsNotEmpty()
  name: string;

  // Tipo de proyecto
  @IsEnum(ProjectType)
  @IsNotEmpty()
  type: ProjectType;

  // Descripción (opcional)
  @IsString()
  @IsOptional()
  description?: string;

  // ID del cliente
  @IsMongoId()
  @IsNotEmpty()
  clientId: string;
}
