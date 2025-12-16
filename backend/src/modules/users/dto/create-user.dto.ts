// Importaciones
import { IsEmail, IsEnum, IsNotEmpty, IsOptional, IsString } from 'class-validator';
import { Transform } from 'class-transformer';
import { UserRole } from '../entities/user.entity';

// DTO para crear un usuario

export class CreateUserDto {
  // Nombre completo del usuario (obligatorio, se eliminan espacios en blanco)
  @IsString()
  @IsNotEmpty()
  @Transform(({ value }) => value?.trim())
  name: string;

  // Correo electrónico (obligatorio, se convierte a minúsculas y elimina espacios)
  @IsEmail()
  @IsNotEmpty()
  @Transform(({ value }) => value?.trim().toLowerCase())
  email: string;

  // Contraseña del usuario (obligatoria)
  @IsString()
  @IsNotEmpty()
  password: string;

  // Número de teléfono (opcional)
  @IsString()
  @IsOptional()
  phone?: string;

  // Rol del usuario (opcional, usa el enum UserRole)
  @IsEnum(UserRole)
  @IsOptional()
  role?: UserRole;

  // ID del área a la que pertenece el usuario (opcional)
  @IsString()
  @IsOptional()
  area?: string;
}
