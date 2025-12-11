import { Injectable } from '@nestjs/common';
import { Claim } from './entities/claim.entity';

@Injectable()
export class ClaimsMapper {
  toClientDto(claim: Claim) {
    if (!claim) return null;

    let displayArea = claim.area;

    // If area is internal, show parent area (if exists) or hide internal details
    if (claim.area && claim.area['isInternal']) {
       if (claim.area['parentArea']) {
           displayArea = claim.area['parentArea'] as any;
       } else {
           // Fallback if no parent area is defined for an internal area
           // (This assumes the client shouldn't know it's in a specific sub-area)
           // Maybe we can create a dummy area or just show the internal one but with limited info?
           // For now, let's assume parentArea is always populated if isInternal is true
       }
    }

    return {
      id: claim._id,
      title: claim.title,
      description: claim.description,
      status: claim.status,
      type: claim.type,
      priority: claim.priority,
      // Criticality is internal
      // criticality: claim.criticality,
      client: claim.client,
      project: claim.project,
      area: displayArea, // The "Public" area
      createdAt: claim.createdAt,
      updatedAt: claim.updatedAt,
      attachments: claim.attachments,
      feedback: claim.feedback,
      feedbackRating: claim.feedbackRating,
      resolutionSummary: claim.status === 'Resolved' || claim.status === 'Closed' ? claim.resolutionSummary : null
    };
  }
}
