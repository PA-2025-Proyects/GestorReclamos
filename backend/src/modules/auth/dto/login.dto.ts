// Importaciones
import { IsEmail, IsNotEmpty, IsString } from 'class-validator';
import { Transform } from 'class-transformer';

// DTO para el inicio de sesión
export class LoginDto {
  // Email del usuario (formato válido requerido)
  @IsEmail()
  @IsNotEmpty()
  @Transform(({ value }) => value?.trim().toLowerCase())
  email: string;

  // Contraseña del usuario (no puede estar vacía)
  @IsString()
  @IsNotEmpty()
  password: string;
}
