// Importaciones
import { IsNotEmpty, IsOptional, IsString, IsArray } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

// DTO para crear un comentario interno en un reclamo

export class CreateInternalCommentDto {
  // Contenido del comentario (obligatorio)
  @ApiProperty({
    example: 'Investigando logs...',
    description: 'Contenido del comentario',
  })
  @IsString()
  @IsNotEmpty()
  message: string;

  // Arreglo opcional de IDs de archivos adjuntos
  @ApiPropertyOptional({
    type: [String],
    example: ['fileId1'],
    description: 'IDs de archivos adjuntos',
  })
  @IsArray()
  @IsString({ each: true })
  @IsOptional()
  attachments?: string[];

  // El ID del usuario se extraerá del token JWT
}
