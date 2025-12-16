// Importaciones
import { IsNotEmpty, IsOptional, IsString, IsArray } from 'class-validator';

// DTO para crear un comentario interno en un reclamo

export class CreateInternalCommentDto {
  // Contenido del comentario (obligatorio)
  @IsString()
  @IsNotEmpty()
  message: string;

  // Arreglo opcional de IDs de archivos adjuntos
  @IsArray()
  @IsString({ each: true })
  @IsOptional()
  attachments?: string[];
  
  // El ID del usuario se extraerá del token JWT
}
