import { Injectable, NotFoundException } from '@nestjs/common';
import { CreateClaimDto } from './dto/create-claim.dto';
import { UpdateClaimDto } from './dto/update-claim.dto';
import { ClaimsRepository } from './repositories/claims.repository';
import { ClaimHistoryRepository } from './repositories/claim-history.repository';
import { ClientsRepository } from '../clients/repositories/clients.repository';
import { AreasRepository } from '../areas/repositories/areas.repository';
import { UsersRepository } from '../users/repositories/users.repository';
import { ClaimStatus, Claim } from './entities/claim.entity';
import { HistoryAction } from './entities/claim-history.entity';
import { ClientSession, Types } from 'mongoose';

import { AddFeedbackDto } from './dto/add-feedback.dto';

import { ProjectsRepository } from '../projects/repositories/projects.repository';
import { InternalCommentsRepository } from './repositories/internal-comments.repository';
import { CreateInternalCommentDto } from './dto/create-internal-comment.dto';
import { NotificationsService } from '../notifications/notifications.service';

@Injectable()
export class ClaimsService {
  constructor(
    private readonly claimsRepository: ClaimsRepository,
    private readonly historyRepository: ClaimHistoryRepository,
    private readonly commentsRepository: InternalCommentsRepository,
    private readonly clientsRepository: ClientsRepository,
    private readonly projectsRepository: ProjectsRepository,
    private readonly areasRepository: AreasRepository,
    private readonly usersRepository: UsersRepository,
    private readonly notificationsService: NotificationsService,
  ) {}

  async addFeedback(id: string, addFeedbackDto: AddFeedbackDto) {
      return this.claimsRepository.update(id, {
          feedback: addFeedbackDto.feedback,
          feedbackRating: addFeedbackDto.rating
      } as any);
  }

  async addInternalComment(claimId: string, userId: string, createCommentDto: CreateInternalCommentDto) {
    const claim = await this.claimsRepository.findById(claimId);
    const user = await this.usersRepository.findById(userId);

    const comment = await this.commentsRepository.create({
        claim: claim,
        user: user,
        message: createCommentDto.message,
        attachments: createCommentDto.attachments || []
    });

    // Optionally record in history that a comment was added
    await this.historyRepository.create({
        claim: claim,
        action: HistoryAction.COMMENT_ADDED,
        description: 'Internal comment added',
        performedBy: user as any
    });

    return comment;
  }

  async getInternalComments(claimId: string) {
      return this.commentsRepository.findByClaimId(claimId);
  }

  async create(createClaimDto: CreateClaimDto) {
    const session = await this.claimsRepository.startSession();
    session.startTransaction();

    try {
      const client = await this.clientsRepository.findById(createClaimDto.clientId);
      
      const project = await this.projectsRepository.findById(createClaimDto.projectId);
      if (!project) {
          throw new NotFoundException('Project not found');
      }

      let area: any = null;
      if (createClaimDto.areaId) {
          area = await this.areasRepository.findById(createClaimDto.areaId);
      }

      const newClaim = await this.claimsRepository.create({
          ...createClaimDto,
          client: client as any,
          project: project as any,
          area: area as any,
          status: ClaimStatus.OPEN
      }, session);

      // Create history entry
      await this.historyRepository.create({
          claim: newClaim,
          action: HistoryAction.CREATED,
          description: 'Claim created',
          newArea: area as any,
          newStatus: ClaimStatus.OPEN,
      }, session);

      await session.commitTransaction();
      return newClaim;
    } catch (error) {
      await session.abortTransaction();
      throw error;
    } finally {
      await session.endSession();
    }
  }

  async findAll(query: any = {}) {
    const filter: any = {};
    
    if (query.status) {
        filter.status = query.status;
    }
    
    if (query.priority) {
        filter.priority = query.priority;
    }
    
    if (query.type) {
        filter.type = query.type;
    }

    if (query.clientId) {
        filter.client = query.clientId;
    }
    
    if (query.projectId) {
        filter.project = query.projectId;
    }

    if (query.search) {
        filter.$or = [
            { title: { $regex: query.search, $options: 'i' } },
            { description: { $regex: query.search, $options: 'i' } }
        ];
    }

    return this.claimsRepository.findAll(filter);
  }

  async findOne(id: string) {
    return this.claimsRepository.findById(id);
  }
  
  async getHistory(id: string) {
      return this.historyRepository.findByClaimId(id);
  }

  async update(id: string, updateClaimDto: UpdateClaimDto) {
    const session = await this.claimsRepository.startSession();
    session.startTransaction();

    try {
        const currentClaim = await this.claimsRepository.findById(id);
        
        const updateData: any = { ...updateClaimDto };
        let historyAction: HistoryAction | null = null;
        let description = 'Claim updated';
        let previousArea = currentClaim.area;
        let newArea = currentClaim.area;
        let previousAssignee = currentClaim.assignedTo;
        let newAssignee = currentClaim.assignedTo;
        let previousStatus = currentClaim.status;
        let newStatus = currentClaim.status;
        
        // Handle Area Change
        if (updateClaimDto.areaId && updateClaimDto.areaId !== currentClaim.area?.toString()) {
             const area = await this.areasRepository.findById(updateClaimDto.areaId);
             updateData.area = area;
             newArea = area as any;
             historyAction = HistoryAction.AREA_CHANGED;
             description = `Area changed from ${previousArea?.['name'] || 'None'} to ${area.name}`;
             
             // Send notification
             // We need to fetch the responsible user for the area. For now we assume there's a mechanism or we pass null if not available immediately.
             // Ideally Area entity has a responsibleUserId field.
             this.notificationsService.notifyAreaChange(id, previousArea?.['name'] || 'None', area.name, 'area_responsible@example.com'); // Placeholder email
        }

        // Handle Assignment Change
        if (updateClaimDto.assignedTo && updateClaimDto.assignedTo !== currentClaim.assignedTo?.toString()) {
            const user = await this.usersRepository.findById(updateClaimDto.assignedTo);
            updateData.assignedTo = user;
            newAssignee = user as any;
            if (!historyAction) historyAction = HistoryAction.ASSIGNED; // Prefer specific actions
            description = `Assigned to ${user.name}`;
             
             // Send notification
             this.notificationsService.notifyAssigneeChange(id, user.name, user.email, user._id.toString());
        }

        // Handle Status Change
        if (updateClaimDto.status && updateClaimDto.status !== currentClaim.status) {
            updateData.status = updateClaimDto.status;
            newStatus = updateClaimDto.status;
            historyAction = HistoryAction.STATUS_CHANGED;
            description = `Status changed to ${updateClaimDto.status}`;
            
            if (updateClaimDto.status === ClaimStatus.RESOLVED || updateClaimDto.status === ClaimStatus.CLOSED) {
                historyAction = updateClaimDto.status === ClaimStatus.RESOLVED ? HistoryAction.RESOLVED : HistoryAction.CLOSED;
                updateData.resolvedAt = new Date();
                if (updateClaimDto.userId) {
                     const user = await this.usersRepository.findById(updateClaimDto.userId);
                     updateData.resolvedBy = user;
                }
            }
        }
        
        const updatedClaim = await this.claimsRepository.update(id, updateData, session);
        
        // Record History if significant change occurred
        if (historyAction || updateClaimDto.resolutionSummary) {
             let performedBy: any = null;
             if (updateClaimDto.userId) {
                 performedBy = await this.usersRepository.findById(updateClaimDto.userId);
             }

             await this.historyRepository.create({
                 claim: updatedClaim,
                 action: historyAction || HistoryAction.COMMENT_ADDED, // Default if just updating info
                 description: updateClaimDto.resolutionSummary ? `Resolution: ${updateClaimDto.resolutionSummary}` : description,
                 performedBy: performedBy as any,
                 previousArea: previousArea as any,
                 newArea: newArea as any,
                 previousAssignee: previousAssignee as any,
                 newAssignee: newAssignee as any,
                 previousStatus: previousStatus,
                 newStatus: newStatus
             }, session);
        }

        await session.commitTransaction();
        return updatedClaim;

    } catch (error) {
        await session.abortTransaction();
        throw error;
    } finally {
        await session.endSession();
    }
  }

  async remove(id: string) {
    return this.claimsRepository.softDelete(id);
  }
}
