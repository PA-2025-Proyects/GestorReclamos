// Importaciones
import { PartialType } from '@nestjs/swagger';
import { CreateProjectDto } from './create-project.dto';

// DTO para actualizar un proyecto (todos los campos opcionales)
export class UpdateProjectDto extends PartialType(CreateProjectDto) {}
