// Importaciones
import {
  IsEmail,
  IsNotEmpty,
  IsOptional,
  IsString,
  MinLength,
} from 'class-validator';
import { Transform } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

// DTO para el registro de usuarios
export class RegisterDto {
  // Nombre completo del usuario
  @ApiProperty({
    example: 'Juan Perez',
    description: 'Nombre completo del usuario',
  })
  @IsString()
  @IsNotEmpty()
  @Transform(({ value }) => value?.trim())
  name: string;

  // Email del usuario (formato válido requerido)
  @ApiProperty({
    example: 'juan@ejemplo.com',
    description: 'Correo electrónico único',
  })
  @IsEmail()
  @IsNotEmpty()
  @Transform(({ value }) => value?.trim().toLowerCase())
  email: string;

  // Contraseña (mínimo 6 caracteres)
  @ApiProperty({
    example: 'securePass123',
    description: 'Contraseña (mínimo 6 caracteres)',
    minLength: 6,
  })
  @IsString()
  @IsNotEmpty()
  @MinLength(6)
  password: string;

  @ApiPropertyOptional({
    example: '+5491112345678',
    description: 'Teléfono de contacto',
  })
  @IsString()
  @IsOptional()
  phone?: string;
}
