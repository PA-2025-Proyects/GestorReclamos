// Caso de uso: gestiona cambio de estado y resolución del reclamo
import { Injectable } from '@nestjs/common';
import { HistoryAction } from '../entities/claim-history.entity';
import { Claim, ClaimStatus } from '../entities/claim.entity';
import { UsersRepository } from '../../users/repositories/users.repository';

type ExecuteParams = {
  currentClaim: Claim;
  status?: ClaimStatus;
  userId?: string;
};

type ExecuteResult =
  | null
  | {
      updatePatch: { status: ClaimStatus; resolvedAt?: Date; resolvedBy?: any };
      historyData: {
        action: HistoryAction;
        description: string;
        previousStatus: ClaimStatus;
        newStatus: ClaimStatus;
      };
    };

@Injectable()
export class ChangeClaimStatusUseCase {
  constructor(private readonly usersRepository: UsersRepository) {}

  // Ejecuta la regla de cambio de estado y devuelve parches + historial
  async execute({ currentClaim, status, userId }: ExecuteParams): Promise<ExecuteResult> {
    if (!status || status === currentClaim.status) {
      return null;
    }

    const updatePatch: any = { status };
    let action: HistoryAction = HistoryAction.STATUS_CHANGED;
    let description = `Estado cambiado a ${status}`;

    if (status === ClaimStatus.RESOLVED) {
      action = HistoryAction.RESOLVED;
      updatePatch.resolvedAt = new Date();
      if (userId) {
        const user = await this.usersRepository.findById(userId);
        updatePatch.resolvedBy = user._id;
      }
    }

    return {
      updatePatch,
      historyData: {
        action,
        description,
        previousStatus: currentClaim.status,
        newStatus: status,
      },
    };
  }
}
