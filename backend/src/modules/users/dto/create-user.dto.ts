// Importaciones
import {
  IsEmail,
  IsEnum,
  IsNotEmpty,
  IsOptional,
  IsString,
} from 'class-validator';
import { Transform } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { UserRole } from '../entities/user.entity';

// DTO para crear un usuario

export class CreateUserDto {
  // Nombre completo del usuario (obligatorio, se eliminan espacios en blanco)
  @ApiProperty({ example: 'Agente Smith', description: 'Nombre completo' })
  @IsString()
  @IsNotEmpty()
  @Transform(({ value }) => value?.trim())
  name: string;

  // Correo electrónico (obligatorio, se convierte a minúsculas y elimina espacios)
  @ApiProperty({
    example: 'smith@matrix.com',
    description: 'Correo electrónico',
  })
  @IsEmail()
  @IsNotEmpty()
  @Transform(({ value }) => value?.trim().toLowerCase())
  email: string;

  // Contraseña del usuario (obligatoria)
  @ApiProperty({ example: 'password123', description: 'Contraseña' })
  @IsString()
  @IsNotEmpty()
  password: string;

  // Número de teléfono (opcional)
  @ApiPropertyOptional({ example: '+123456789', description: 'Teléfono' })
  @IsString()
  @IsOptional()
  phone?: string;

  // Rol del usuario (opcional, usa el enum UserRole)
  @ApiPropertyOptional({
    enum: UserRole,
    example: UserRole.AGENT,
    description: 'Rol del usuario',
  })
  @IsEnum(UserRole)
  @IsOptional()
  role?: UserRole;

  // ID del área a la que pertenece el usuario (opcional)
  @ApiPropertyOptional({
    example: '60d0fe4f5311236168a109ca',
    description: 'ID del Área (si aplica)',
  })
  @IsString()
  @IsOptional()
  area?: string;
}
