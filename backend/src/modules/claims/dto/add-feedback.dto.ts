// Importaciones
import { IsInt, IsNotEmpty, IsOptional, IsString, Max, Min } from 'class-validator';

// DTO para agregar retroalimentación a un reclamo

export class AddFeedbackDto {
    // Comentario de retroalimentación (obligatorio)
    @IsString()
    @IsNotEmpty()
    feedback: string;

    // Calificación del 1 al 5 (obligatoria)
    @IsInt()
    @Min(1)
    @Max(5)
    @IsNotEmpty()
    rating: number;
}
