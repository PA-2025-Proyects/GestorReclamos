import { Injectable, BadRequestException } from '@nestjs/common';
import { ClaimsService } from '../../claims/claims.service';
import { ClaimStatus } from '../../claims/entities/claim.entity';
import { ProjectsRepository } from '../repositories/projects.repository';

@Injectable()
export class DeleteProjectUseCase {
  constructor(
    private readonly claimsService: ClaimsService,
    private readonly projectsRepository: ProjectsRepository,
  ) {}

  async execute(projectId: string): Promise<any> {
    const claims = await this.claimsService.findAll({ projectId });
    const unresolvedClaims = claims.filter(
      (claim) => claim.status !== ClaimStatus.RESOLVED,
    );
    if (unresolvedClaims.length > 0) {
      throw new BadRequestException(
        `No se puede eliminar el proyecto porque tiene ${unresolvedClaims.length} reclamo(s) pendiente(s).`,
      );
    }
    return this.projectsRepository.softDelete(projectId);
  }
}
