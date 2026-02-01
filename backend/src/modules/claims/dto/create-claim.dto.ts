// Importaciones
import {
  IsEnum,
  IsNotEmpty,
  IsOptional,
  IsString,
  IsArray,
  IsMongoId,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  ClaimType,
  ClaimPriority,
  ClaimCriticality,
} from '../entities/claim.entity';

// DTO para crear un reclamo

export class CreateClaimDto {
  // Título del reclamo (obligatorio)
  @ApiProperty({ example: 'Error en login', description: 'Título del reclamo' })
  @IsString()
  @IsNotEmpty()
  title: string;

  // Descripción detallada del reclamo (obligatoria)
  @ApiProperty({
    example: 'No puedo ingresar con mis credenciales',
    description: 'Descripción detallada',
  })
  @IsString()
  @IsNotEmpty()
  description: string;

  // Tipo de reclamo (obligatorio)
  @ApiProperty({
    enum: ClaimType,
    example: ClaimType.TECHNICAL_SUPPORT,
    description: 'Tipo de reclamo',
  })
  @IsEnum(ClaimType)
  @IsNotEmpty()
  type: ClaimType;

  // Prioridad del reclamo (obligatoria)
  @ApiProperty({
    enum: ClaimPriority,
    example: ClaimPriority.HIGH,
    description: 'Prioridad',
  })
  @IsEnum(ClaimPriority)
  @IsNotEmpty()
  priority: ClaimPriority;

  // Nivel de criticidad del reclamo (obligatorio)
  @ApiProperty({
    enum: ClaimCriticality,
    example: ClaimCriticality.HIGH,
    description: 'Criticidad',
  })
  @IsEnum(ClaimCriticality)
  @IsNotEmpty()
  criticality: ClaimCriticality;

  // ID del cliente asociado al reclamo (formato MongoDB ID)
  @ApiProperty({
    example: '60d0fe4f5311236168a109ca',
    description: 'ID del Cliente',
  })
  @IsString()
  @IsMongoId()
  clientId: string;

  // ID del proyecto asociado (formato MongoDB ID, obligatorio)
  @ApiProperty({
    example: '60d0fe4f5311236168a109cb',
    description: 'ID del Proyecto',
  })
  @IsString()
  @IsMongoId()
  @IsNotEmpty()
  projectId: string;

  // ID del área responsable (obligatorio)
  @ApiProperty({
    example: '60d0fe4f5311236168a109cc',
    description: 'ID del Área responsable',
  })
  @IsString()
  @IsNotEmpty()
  areaId: string;

  // Arreglo opcional de IDs de archivos adjuntos
  @ApiPropertyOptional({
    type: [String],
    example: ['fileId1', 'fileId2'],
    description: 'IDs de archivos adjuntos',
  })
  @IsArray()
  @IsOptional()
  attachments?: string[];
}
