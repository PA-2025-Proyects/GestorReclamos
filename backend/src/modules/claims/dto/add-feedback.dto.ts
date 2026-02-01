// Importaciones
import {
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  Max,
  Min,
} from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

// DTO para agregar retroalimentación a un reclamo

export class AddFeedbackDto {
  // Comentario de retroalimentación (obligatorio)
  @ApiProperty({
    example: 'Excelente servicio',
    description: 'Comentario del cliente',
  })
  @IsString()
  @IsNotEmpty()
  feedback: string;

  // Calificación del 1 al 5 (obligatoria)
  @ApiProperty({
    example: 5,
    description: 'Calificación (1-5)',
    minimum: 1,
    maximum: 5,
  })
  @IsInt()
  @Min(1)
  @Max(5)
  @IsNotEmpty()
  rating: number;
}
