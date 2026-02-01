import { Injectable, ForbiddenException } from '@nestjs/common';
import { ProjectsRepository } from '../repositories/projects.repository';
import { ClaimsService } from '../../claims/claims.service';
import { UserRole } from '../../users/entities/user.entity';
import { ClaimStatus } from '../../claims/entities/claim.entity';

@Injectable()
export class RemoveProjectWithAuthorizationUseCase {
  constructor(
    private readonly projectsRepository: ProjectsRepository,
    private readonly claimsService: ClaimsService,
  ) {}

  async execute(id: string, role: UserRole, userId: string) {
    if (role === UserRole.CLIENT) {
      const project = await this.projectsRepository.findById(id);
      const clientId =
        (project.client as any)._id?.toString() ?? (project.client as any).toString();
      if (clientId !== userId) {
        throw new ForbiddenException('Solo puedes eliminar tus propios proyectos');
      }
      const unresolvedClaims = await this.claimsService.findAll({
        projectId: id,
        status: { $ne: ClaimStatus.RESOLVED },
      });
      if (unresolvedClaims.length > 0) {
        throw new ForbiddenException(
          'No se puede eliminar el proyecto con reclamos pendientes',
        );
      }
    }
    return this.projectsRepository.softDelete(id);
  }
}
