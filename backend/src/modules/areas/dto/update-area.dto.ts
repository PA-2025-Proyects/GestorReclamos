// Importaciones
import { PartialType } from '@nestjs/mapped-types';
import { CreateAreaDto } from './create-area.dto';

/**
 * DTO para actualizar un área.
 * Hereda todos los campos de CreateAreaDto pero los hace opcionales.
 */
export class UpdateAreaDto extends PartialType(CreateAreaDto) {}
