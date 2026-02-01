// Importaciones
import { PartialType } from '@nestjs/swagger';
import { CreateClaimDto } from './create-claim.dto';
import { IsEnum, IsOptional, IsString } from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';
import { ClaimStatus } from '../entities/claim.entity';

// DTO para actualizar un reclamo (todos los campos son opcionales)

export class UpdateClaimDto extends PartialType(CreateClaimDto) {
  // Nuevo estado del reclamo (opcional)
  @ApiPropertyOptional({
    enum: ClaimStatus,
    example: ClaimStatus.IN_PROCESS,
    description: 'Nuevo estado',
  })
  @IsEnum(ClaimStatus)
  @IsOptional()
  status?: ClaimStatus;

  // ID del usuario asignado (opcional)
  @ApiPropertyOptional({
    example: '60d0fe4f5311236168a109ca',
    description: 'ID del Agente asignado',
  })
  @IsString()
  @IsOptional()
  assignedTo?: string;

  // Resumen de la resolución (opcional)
  @ApiPropertyOptional({
    example: 'Se reinició el servidor',
    description: 'Resumen de la resolución',
  })
  @IsString()
  @IsOptional()
  resolutionSummary?: string;

  // ID del usuario que realiza la actualización (para historial)
  @ApiPropertyOptional({
    example: '60d0fe4f5311236168a109ca',
    description: 'ID del usuario que modifica',
  })
  @IsString()
  @IsOptional()
  userId?: string;
}
