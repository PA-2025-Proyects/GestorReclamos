// Caso de uso: gestiona cambio de área de un reclamo y sus efectos
import { Injectable } from '@nestjs/common';
import { HistoryAction } from '../entities/claim-history.entity';
import { AreasRepository } from '../../areas/repositories/areas.repository';
import { UsersRepository } from '../../users/repositories/users.repository';
import { NotificationsService } from '../../notifications/notifications.service';
import { Claim } from '../entities/claim.entity';
import { UserRole } from '../../users/entities/user.entity';

type ExecuteParams = {
  claimId: string;
  currentClaim: Claim;
  areaId?: string;
};

type ExecuteResult =
  | null
  | {
      updatePatch: { area: any };
      historyData: {
        action: HistoryAction;
        description: string;
        previousArea: any;
        newArea: any;
      };
    };

@Injectable()
export class ChangeClaimAreaUseCase {
  constructor(
    private readonly areasRepository: AreasRepository,
    private readonly usersRepository: UsersRepository,
    private readonly notificationsService: NotificationsService,
  ) {}

  // Ejecuta la regla de cambio de área y devuelve parches + datos de historial
  async execute({ claimId, currentClaim, areaId }: ExecuteParams): Promise<ExecuteResult> {
    if (!areaId || areaId === currentClaim.area?.toString()) {
      return null;
    }

    const previousArea = currentClaim.area as any;
    const area = await this.areasRepository.findById(areaId);
    const updatePatch = { area: area._id };
    const newArea = area as any;
    const action = HistoryAction.AREA_CHANGED;
    const description = `Area changed from ${previousArea?.['name'] || 'None'} to ${area.name}`;

    const supervisors = await this.usersRepository.findAll({
      role: UserRole.SUPERVISOR,
      area: area._id,
    });

    for (const supervisor of supervisors) {
      await this.notificationsService.notifyAreaChange(
        claimId,
        previousArea?.['name'] || 'Sin Area',
        area.name,
        supervisor.email,
        supervisor._id.toString(),
      );
    }

    return {
      updatePatch,
      historyData: {
        action,
        description,
        previousArea,
        newArea,
      },
    };
  }
}
