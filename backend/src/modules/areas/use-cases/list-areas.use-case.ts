import { Injectable } from '@nestjs/common';
import { AreasRepository } from '../repositories/areas.repository';
import { UserRole } from '../../users/entities/user.entity';
import { buildAreasFilter } from '../areas.filters';

@Injectable()
export class ListAreasUseCase {
  constructor(private readonly areasRepository: AreasRepository) {}

  async execute(role: UserRole, query: any = {}) {
    if (role === UserRole.CLIENT) {
      return this.areasRepository.findPublicAreas();
    }
    const filter = buildAreasFilter(query);
    return this.areasRepository.findAll(filter);
  }
}
