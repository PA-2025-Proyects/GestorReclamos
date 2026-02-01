// Caso de uso: gestiona cambio de asignado y transición automática de estado
import { Injectable } from '@nestjs/common';
import { HistoryAction } from '../entities/claim-history.entity';
import { UsersRepository } from '../../users/repositories/users.repository';
import { NotificationsService } from '../../notifications/notifications.service';
import { Claim, ClaimStatus } from '../entities/claim.entity';

type ExecuteParams = {
  claimId: string;
  currentClaim: Claim;
  assignedTo?: string;
};

type ExecuteResult =
  | null
  | {
      updatePatch: { assignedTo: any; status?: ClaimStatus };
      historyData: {
        action: HistoryAction;
        description: string;
        previousAssignee: any;
        newAssignee: any;
        previousStatus: ClaimStatus;
        newStatus: ClaimStatus;
      };
    };

@Injectable()
export class ChangeClaimAssigneeUseCase {
  constructor(
    private readonly usersRepository: UsersRepository,
    private readonly notificationsService: NotificationsService,
  ) {}

  // Ejecuta la regla de cambio de asignado y devuelve parches + historial
  async execute({ claimId, currentClaim, assignedTo }: ExecuteParams): Promise<ExecuteResult> {
    if (!assignedTo || assignedTo === currentClaim.assignedTo?.toString()) {
      return null;
    }

    const previousStatus = currentClaim.status;
    const previousAssignee = currentClaim.assignedTo as any;

    const user = await this.usersRepository.findById(assignedTo);
    const updatePatch: any = { assignedTo: user._id };
    let action: HistoryAction = HistoryAction.ASSIGNED;
    let description = `Asignado a ${user.name}`;
    let newStatus: ClaimStatus = currentClaim.status;

    if (currentClaim.status === ClaimStatus.PENDING) {
      updatePatch.status = ClaimStatus.IN_PROCESS;
      newStatus = ClaimStatus.IN_PROCESS;
      action = HistoryAction.STATUS_CHANGED;
      description = `Asignado a ${user.name} y estado cambiado a ${ClaimStatus.IN_PROCESS}`;
    }

    this.notificationsService.notifyAssigneeChange(
      claimId,
      user.name,
      user.email,
      user._id.toString(),
    );

    return {
      updatePatch,
      historyData: {
        action,
        description,
        previousAssignee,
        newAssignee: user as any,
        previousStatus,
        newStatus,
      },
    };
  }
}
