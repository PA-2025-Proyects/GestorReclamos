// Importaciones
import {
  IsEnum,
  IsNotEmpty,
  IsString,
  IsOptional,
  IsMongoId,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { ProjectType } from '../entities/project.entity';

// DTO para crear un proyecto
export class CreateProjectDto {
  // Nombre del proyecto
  @ApiProperty({
    example: 'Implementación CRM',
    description: 'Nombre del proyecto',
  })
  @IsString()
  @IsNotEmpty()
  name: string;

  // Tipo de proyecto
  @ApiProperty({
    enum: ProjectType,
    example: ProjectType.SOFTWARE_DEV,
    description: 'Tipo de proyecto',
  })
  @IsEnum(ProjectType)
  @IsNotEmpty()
  type: ProjectType;

  // Descripción (opcional)
  @ApiPropertyOptional({
    example: 'Desarrollo e implementación de CRM custom',
    description: 'Descripción detallada',
  })
  @IsString()
  @IsOptional()
  description?: string;

  // ID del cliente
  @ApiProperty({
    example: '60d0fe4f5311236168a109ca',
    description: 'ID del Cliente (Dueño)',
  })
  @IsMongoId()
  @IsNotEmpty()
  clientId: string;
}
