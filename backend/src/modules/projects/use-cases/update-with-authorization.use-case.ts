import { Injectable, ForbiddenException } from '@nestjs/common';
import { ProjectsRepository } from '../repositories/projects.repository';
import { UpdateProjectDto } from '../dto/update-project.dto';
import { UserRole } from '../../users/entities/user.entity';
import { UpdateProjectUseCase } from './update-project.use-case';

@Injectable()
export class UpdateProjectWithAuthorizationUseCase {
  constructor(
    private readonly projectsRepository: ProjectsRepository,
    private readonly updateProjectUseCase: UpdateProjectUseCase,
  ) {}

  async execute(
    id: string,
    dto: UpdateProjectDto,
    role: UserRole,
    userId: string,
  ) {
    if (role === UserRole.CLIENT) {
      const project = await this.projectsRepository.findById(id);
      const clientId =
        (project.client as any)._id?.toString() ?? (project.client as any).toString();
      if (clientId !== userId) {
        throw new ForbiddenException('Solo puedes editar tus propios proyectos');
      }
      delete (dto as any).clientId;
    }
    return this.updateProjectUseCase.execute(id, dto);
  }
}
