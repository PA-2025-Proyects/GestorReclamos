import { Injectable, ForbiddenException, NotFoundException } from '@nestjs/common';
import { ClaimsRepository } from '../repositories/claims.repository';
import { ClaimHistoryRepository } from '../repositories/claim-history.repository';
import { UsersRepository } from '../../users/repositories/users.repository';
import { AddFeedbackDto } from '../dto/add-feedback.dto';
import { HistoryAction } from '../entities/claim-history.entity';
import { UserRole } from '../../users/entities/user.entity';

@Injectable()
export class AddFeedbackAuthorizedUseCase {
  constructor(
    private readonly claimsRepository: ClaimsRepository,
    private readonly historyRepository: ClaimHistoryRepository,
    private readonly usersRepository: UsersRepository,
  ) {}

  async execute(
    claimId: string,
    user: { role: UserRole; userId: string },
    addFeedbackDto: AddFeedbackDto,
  ) {
    if (user.role === UserRole.CLIENT) {
      const claim = await this.claimsRepository.findById(claimId);
      const clientId = user.userId;
      const claimClientId = (claim.client as any)._id
        ? (claim.client as any)._id.toString()
        : (claim.client as any).toString();
      if (!clientId || claimClientId !== clientId) {
        throw new ForbiddenException('Solo puedes dejar feedback en tus propios reclamos');
      }
    }

    const claim = await this.claimsRepository.findById(claimId);
    const userEntity = await this.usersRepository.findById(user.userId);
    if (!userEntity) throw new NotFoundException('Usuario no encontrado');

    const updatedClaim = await this.claimsRepository.update(claimId, {
      feedback: addFeedbackDto.feedback,
      feedbackRating: addFeedbackDto.rating,
    } as any);

    await this.historyRepository.create({
      claim: claim,
      action: HistoryAction.FEEDBACK_ADDED,
      description: `Feedback agregado: ${addFeedbackDto.rating}/5`,
      performedBy: userEntity as any,
    });

    return updatedClaim;
  }
}
