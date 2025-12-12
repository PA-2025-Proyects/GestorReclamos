import { Injectable, NotFoundException, Inject, forwardRef } from '@nestjs/common';
import { CreateClaimDto } from './dto/create-claim.dto';
import { UpdateClaimDto } from './dto/update-claim.dto';
import { ClaimsRepository } from './repositories/claims.repository';
import { ClaimHistoryRepository } from './repositories/claim-history.repository';
import { AreasRepository } from '../areas/repositories/areas.repository';
import { UsersRepository } from '../users/repositories/users.repository';
import { UserRole } from '../users/entities/user.entity';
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
    @Inject(forwardRef(() => ProjectsRepository))
    private readonly projectsRepository: ProjectsRepository,
    private readonly areasRepository: AreasRepository,
    private readonly usersRepository: UsersRepository,
    private readonly notificationsService: NotificationsService,
  ) {}

  async addFeedback(id: string, userId: string, addFeedbackDto: AddFeedbackDto) {
      const claim = await this.claimsRepository.findById(id);
      const user = await this.usersRepository.findById(userId);

      const updatedClaim = await this.claimsRepository.update(id, {
          feedback: addFeedbackDto.feedback,
          feedbackRating: addFeedbackDto.rating
      } as any);

      await this.historyRepository.create({
          claim: claim,
          action: HistoryAction.FEEDBACK_ADDED,
          description: `Feedback added: ${addFeedbackDto.rating}/5`,
          performedBy: user as any
      });

      return updatedClaim;
  }

  async addInternalComment(claimId: string, userId: string, createCommentDto: CreateInternalCommentDto) {
    const claim = await this.claimsRepository.findById(claimId);
    const user = await this.usersRepository.findById(userId);

    const comment = await this.commentsRepository.create({
        claim: claim._id,
        user: user._id,
        message: createCommentDto.message,
        attachments: createCommentDto.attachments || []
    });

    // Comment history recording removed as per request
    /*
    await this.historyRepository.create({
        claim: claim,
        action: HistoryAction.COMMENT_ADDED,
        description: 'Internal comment added',
        performedBy: user as any
    });
    */

    return comment;
  }

  async getInternalComments(claimId: string) {
      return this.commentsRepository.findByClaimId(claimId);
  }

  async create(createClaimDto: CreateClaimDto) {
    const session = await this.claimsRepository.startSession();
    session.startTransaction();

    try {
      // client is now a User
      const client = await this.usersRepository.findById(createClaimDto.clientId);
      if (!client) {
        throw new NotFoundException('Client User not found');
      }
      
      const project = await this.projectsRepository.findById(createClaimDto.projectId);
      if (!project) {
          throw new NotFoundException('Project not found');
      }

      let area: any = null;
      if (createClaimDto.areaId) {
          area = await this.areasRepository.findById(createClaimDto.areaId);
          if (!area) {
              throw new NotFoundException('Area not found');
          }
      } else {
           throw new Error('Area is required');
      }

      const newClaim = await this.claimsRepository.create({
          ...createClaimDto,
          client: client._id,
          project: project._id,
          area: area._id,
          status: ClaimStatus.PENDING
      }, session);

      // Create history entry
      await this.historyRepository.create({
          claim: newClaim,
          action: HistoryAction.CREATED,
          description: 'Claim created',
          newArea: area as any,
          newStatus: ClaimStatus.PENDING,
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
        filter.client = new Types.ObjectId(query.clientId);
    }
    
    if (query.projectId) {
        filter.project = new Types.ObjectId(query.projectId);
    }

    if (query.assignedTo) {
        filter.assignedTo = new Types.ObjectId(query.assignedTo);
    }

    if (query.areaId) {
        // Find sub-areas to include them in the filter
        // If a client filters by "IT" (Public), they should also see claims in "Backend" (Internal, child of IT)
        const subAreas = await this.areasRepository.findSubAreas(query.areaId);
        const areaIds = [new Types.ObjectId(query.areaId), ...subAreas.map(a => a._id)];
        
        filter.area = { $in: areaIds };
    }

    if (query.areaIdOrNull) {
        if (query.areaIdOrNull === 'null') {
            filter.area = null;
        } else {
            const subAreas = await this.areasRepository.findSubAreas(query.areaIdOrNull);
            const areaIds = [new Types.ObjectId(query.areaIdOrNull), ...subAreas.map(a => a._id)];
            
            if (!filter.$and) filter.$and = [];
            filter.$and.push({
                $or: [
                    { area: { $in: areaIds } },
                    { area: null }
                ]
            });
        }
    }

    if (query.search) {
        filter.$or = [
            { title: { $regex: query.search, $options: 'i' } },
            { description: { $regex: query.search, $options: 'i' } }
        ];
    }
    
    const sort: any = {};
    if (query.sort === 'desc') {
        sort.createdAt = -1;
    } else {
        sort.createdAt = 1;
    }

    const claims = await this.claimsRepository.findAll(filter, sort);

    if (query.maskInternalAreas) {
        return claims.map(claim => this.maskInternalArea(claim));
    }

    return claims;
  }

  async findOne(id: string, options: { maskInternalAreas?: boolean } = {}) {
    const claim = await this.claimsRepository.findById(id);
    
    if (options.maskInternalAreas) {
        return this.maskInternalArea(claim);
    }

    return claim;
  }

  private maskInternalArea(claim: Claim): Claim {
      const area: any = claim.area;
      // Check if area exists and is internal
      if (area && area.isInternal) {
          // If it has a parent area, show that instead
          if (area.parentArea) {
              claim.area = area.parentArea;
          } 
          // If no parent area, keep it as is or handle otherwise? 
          // For now, if it's internal and has no parent, we leave it (or could nullify it).
          // Assuming valid data structure has parents for subareas.
      }
      return claim;
  }

  
  async getHistory(id: string) {
      return this.historyRepository.findByClaimId(id);
  }

  async update(id: string, updateClaimDto: UpdateClaimDto) {
    const session = await this.claimsRepository.startSession();
    session.startTransaction();

    try {
        const currentClaim = await this.claimsRepository.findById(id);
        
        // Prevent editing client and project
        delete (updateClaimDto as any).clientId;
        delete (updateClaimDto as any).projectId;
        delete (updateClaimDto as any).client;
        delete (updateClaimDto as any).project;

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
             updateData.area = area._id;
             newArea = area as any;
             historyAction = HistoryAction.AREA_CHANGED;
             description = `Area changed from ${previousArea?.['name'] || 'None'} to ${area.name}`;
             
             // Find Supervisors of the new Area
             const supervisors = await this.usersRepository.findAll({
                 role: UserRole.SUPERVISOR,
                 area: area._id
             });

             // Notify each supervisor
             for (const supervisor of supervisors) {
                 await this.notificationsService.notifyAreaChange(
                     id,
                     previousArea?.['name'] || 'Sin Area',
                     area.name,
                     supervisor.email,
                     supervisor._id.toString()
                 );
             }
        }

        // Handle Assignment Change
        if (updateClaimDto.assignedTo && updateClaimDto.assignedTo !== currentClaim.assignedTo?.toString()) {
            const user = await this.usersRepository.findById(updateClaimDto.assignedTo);
            updateData.assignedTo = user._id;
            newAssignee = user as any;
            if (!historyAction) historyAction = HistoryAction.ASSIGNED; // Prefer specific actions
            description = `Assigned to ${user.name}`;
            
            // Auto-transition to IN_PROCESS if currently PENDING
            if (currentClaim.status === ClaimStatus.PENDING) {
                updateData.status = ClaimStatus.IN_PROCESS;
                newStatus = ClaimStatus.IN_PROCESS;
                historyAction = HistoryAction.STATUS_CHANGED; // Override to show status change + assignment context
                description = `Assigned to ${user.name} and status changed to ${ClaimStatus.IN_PROCESS}`;
            }
             
             // Send notification
             this.notificationsService.notifyAssigneeChange(id, user.name, user.email, user._id.toString());
        }

        // Handle Status Change
        if (updateClaimDto.status && updateClaimDto.status !== currentClaim.status) {
            updateData.status = updateClaimDto.status;
            newStatus = updateClaimDto.status;
            historyAction = HistoryAction.STATUS_CHANGED;
            description = `Status changed to ${updateClaimDto.status}`;
            
            if (updateClaimDto.status === ClaimStatus.RESOLVED) {
                historyAction = HistoryAction.RESOLVED;
                updateData.resolvedAt = new Date();
                if (updateClaimDto.userId) {
                     const user = await this.usersRepository.findById(updateClaimDto.userId);
                     updateData.resolvedBy = user._id;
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
