// Importaciones
import { Injectable } from '@nestjs/common';
import { CreateAreaDto } from './dto/create-area.dto';
import { UpdateAreaDto } from './dto/update-area.dto';
import { AreasRepository } from './repositories/areas.repository';
import { buildAreasFilter } from './areas.filters';
import { ListAreasUseCase } from './use-cases/list-areas.use-case';
import { UserRole } from '../users/entities/user.entity';

// Servicio de áreas
@Injectable()
export class AreasService {
  constructor(
    private readonly areasRepository: AreasRepository,
    private readonly listAreasUseCase: ListAreasUseCase,
  ) {}

  // Crea área
  async create(createAreaDto: CreateAreaDto) {
    return this.areasRepository.createOrRestoreUnique(createAreaDto);
  }

  // Obtiene áreas
  async findAll(query: any = {}) {
    const filter = buildAreasFilter(query);
    return this.areasRepository.findAll(filter);
  }

  async findAllByRole(query: any = {}, role: UserRole) {
    return this.listAreasUseCase.execute(role, query);
  }

  // Obtiene áreas públicas
  async findAllPublic() {
    return this.areasRepository.findPublicAreas();
  }

  // Obtiene por ID
  async findOne(id: string) {
    return this.areasRepository.findById(id);
  }

  // Actualiza área existente
  async update(id: string, updateAreaDto: UpdateAreaDto) {
    return this.areasRepository.update(id, updateAreaDto);
  }

  // Elimina área (soft delete)
  async remove(id: string) {
    return this.areasRepository.softDelete(id);
  }
}
