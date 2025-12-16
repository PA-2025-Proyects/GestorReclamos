// Importaciones
import { PartialType } from '@nestjs/mapped-types';
import { CreateClaimDto } from './create-claim.dto';
import { IsEnum, IsOptional, IsString } from 'class-validator';
import { ClaimStatus } from '../entities/claim.entity';

// DTO para actualizar un reclamo (todos los campos son opcionales)

export class UpdateClaimDto extends PartialType(CreateClaimDto) {
    // Nuevo estado del reclamo (opcional)
    @IsEnum(ClaimStatus)
    @IsOptional()
    status?: ClaimStatus;

    // ID del usuario asignado (opcional)
    @IsString()
    @IsOptional()
    assignedTo?: string;

    // Resumen de la resolución (opcional)
    @IsString()
    @IsOptional()
    resolutionSummary?: string;
    
    // ID del usuario que realiza la actualización (para historial)
    @IsString()
    @IsOptional()
    userId?: string;
}
