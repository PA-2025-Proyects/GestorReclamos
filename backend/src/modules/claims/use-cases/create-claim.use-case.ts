import { Injectable, NotFoundException } from '@nestjs/common';
import { CreateClaimDto } from '../dto/create-claim.dto';
import { ClaimsRepository } from '../repositories/claims.repository';
import { ClaimStatus } from '../entities/claim.entity';
import { ClaimHistoryRepository } from '../repositories/claim-history.repository';
import { HistoryAction } from '../entities/claim-history.entity';
import { UsersRepository } from '../../users/repositories/users.repository';
import { ProjectsRepository } from '../../projects/repositories/projects.repository';
import { AreasRepository } from '../../areas/repositories/areas.repository';

@Injectable()
export class CreateClaimUseCase {
  constructor(
    private readonly claimsRepository: ClaimsRepository,
    private readonly historyRepository: ClaimHistoryRepository,
    private readonly usersRepository: UsersRepository,
    private readonly projectsRepository: ProjectsRepository,
    private readonly areasRepository: AreasRepository,
  ) {}

  async execute(createClaimDto: CreateClaimDto) {
    return this.claimsRepository.withTransaction(async (session) => {
      const client = await this.usersRepository.findById(createClaimDto.clientId);
      if (!client) {
        throw new NotFoundException('Usuario cliente no encontrado');
      }

      const project = await this.projectsRepository.findById(createClaimDto.projectId);
      if (!project) {
        throw new NotFoundException('Proyecto no encontrado');
      }

      let area: any = null;
      if (createClaimDto.areaId) {
        area = await this.areasRepository.findById(createClaimDto.areaId);
        if (!area) {
          throw new NotFoundException('Área no encontrada');
        }
      } else {
        throw new Error('El área es requerida');
      }

      const newClaim = await this.claimsRepository.create(
        {
          ...createClaimDto,
          client: client._id,
          project: project._id,
          area: area._id,
          status: ClaimStatus.PENDING,
        },
        session,
      );

      await this.historyRepository.create(
        {
          claim: newClaim,
          action: HistoryAction.CREATED,
          description: 'Reclamo creado',
          newArea: area,
          newStatus: ClaimStatus.PENDING,
        },
        session,
      );

      return newClaim;
    });
  }
}
