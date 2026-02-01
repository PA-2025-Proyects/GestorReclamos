import { Injectable } from '@nestjs/common';
import { Claim, ClaimStatus } from './entities/claim.entity';

@Injectable()
export class ClaimsMapper {
  toClientDto(claim: Claim) {
    if (!claim) return null;

    let displayArea = claim.area;

    // Mostrar área padre si es un área interna
    if (claim.area && claim.area['isInternal']) {
      if (claim.area['parentArea']) {
        displayArea = claim.area['parentArea'] as any;
      }
    }

    return {
      id: claim._id,
      title: claim.title,
      description: claim.description,
      status: claim.status,
      type: claim.type,
      priority: claim.priority,
      // La criticidad es solo para uso interno
      client: claim.client,
      project: claim.project,
      area: displayArea, // Área pública
      createdAt: claim.createdAt,
      updatedAt: claim.updatedAt,
      attachments: claim.attachments,
      feedback: claim.feedback,
      feedbackRating: claim.feedbackRating,
      resolutionSummary:
        claim.status === ClaimStatus.RESOLVED ? claim.resolutionSummary : null,
    };
  }
}
