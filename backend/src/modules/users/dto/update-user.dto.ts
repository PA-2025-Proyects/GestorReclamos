// Importaciones
import { PartialType } from '@nestjs/mapped-types';
import { CreateUserDto } from './create-user.dto';

/**
 * DTO para actualizar un usuario.
 * Hereda todos los campos de CreateUserDto pero los hace opcionales.
 */
export class UpdateUserDto extends PartialType(CreateUserDto) {}
