import { Injectable } from '@nestjs/common';
import { ProjectsRepository } from '../repositories/projects.repository';
import { buildProjectsFilter } from '../projects.filters';
import { UserRole } from '../../users/entities/user.entity';

@Injectable()
export class FindAllProjectsByRoleUseCase {
  constructor(private readonly projectsRepository: ProjectsRepository) {}

  async execute(query: any = {}, user: any) {
    const q: any = { ...query };
    if (user?.role === UserRole.CLIENT) {
      q.clientId = user.userId;
    }
    const filter = buildProjectsFilter(q);
    return this.projectsRepository.findAll(filter);
  }
}
