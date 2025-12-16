// Importaciones
import { IsEnum, IsNotEmpty, IsOptional, IsString, IsArray, IsMongoId } from 'class-validator';
import { ClaimType, ClaimPriority, ClaimCriticality } from '../entities/claim.entity';

// DTO para crear un reclamo

export class CreateClaimDto {
  // Título del reclamo (obligatorio)
  @IsString()
  @IsNotEmpty()
  title: string;

  // Descripción detallada del reclamo (obligatoria)
  @IsString()
  @IsNotEmpty()
  description: string;

  // Tipo de reclamo (obligatorio)
  @IsEnum(ClaimType)
  @IsNotEmpty()
  type: ClaimType;

  // Prioridad del reclamo (obligatoria)
  @IsEnum(ClaimPriority)
  @IsNotEmpty()
  priority: ClaimPriority;

  // Nivel de criticidad del reclamo (obligatorio)
  @IsEnum(ClaimCriticality)
  @IsNotEmpty()
  criticality: ClaimCriticality;

  // ID del cliente asociado al reclamo (formato MongoDB ID)
  @IsString()
  @IsMongoId()
  clientId: string;

  // ID del proyecto asociado (formato MongoDB ID, obligatorio)
  @IsString()
  @IsMongoId()
  @IsNotEmpty()
  projectId: string;

  // ID del área responsable (obligatorio)
  @IsString()
  @IsNotEmpty()
  areaId: string;
  
  // Arreglo opcional de IDs de archivos adjuntos
  @IsArray()
  @IsOptional()
  attachments?: string[];
}
