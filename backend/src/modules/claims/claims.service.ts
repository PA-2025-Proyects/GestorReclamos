// Importaciones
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

// Servicio de gestión de reclamos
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

  // Agregar feedback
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
          description: `Feedback agregado: ${addFeedbackDto.rating}/5`,
          performedBy: user as any
      });

      return updatedClaim;
  }

  // Verifica permisos
  async addInternalComment(claimId: string, userId: string, createCommentDto: CreateInternalCommentDto) {
    const claim = await this.claimsRepository.findById(claimId);
    const user = await this.usersRepository.findById(userId);

    const comment = await this.commentsRepository.create({
        claim: claim._id,
        user: user._id,
        message: createCommentDto.message,
        attachments: createCommentDto.attachments || []
    });

    // Historial de comentarios deshabilitado

    return comment;
  }

  // Obtiene comentarios de un reclamo
  async getInternalComments(claimId: string) {
      return this.commentsRepository.findByClaimId(claimId);
  }

  // Crea reclamo
  async create(createClaimDto: CreateClaimDto) {
    const session = await this.claimsRepository.startSession();
    session.startTransaction();

    try {
      // El cliente es ahora un Usuario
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

      const newClaim = await this.claimsRepository.create({
          ...createClaimDto,
          client: client._id,
          project: project._id,
          area: area._id,
          status: ClaimStatus.PENDING
      }, session);

      // Crear entrada en el historial
      await this.historyRepository.create({
          claim: newClaim,
          action: HistoryAction.CREATED,
          description: 'Reclamo creado',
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

  // Obtiene reclamos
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
        // Incluir subáreas en el filtro
        // Si un cliente filtra por "TI" (Público), también verá reclamos en "Backend" (Interno, hijo de TI)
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

  // Obtiene por ID
  async findOne(id: string, options: { maskInternalAreas?: boolean } = {}) {
    const claim = await this.claimsRepository.findById(id);
    
    if (options.maskInternalAreas) {
        return this.maskInternalArea(claim);
    }

    return claim;
  }

  // Ocultar información de áreas internas según los permisos
  private maskInternalArea(claim: Claim): Claim {
      const area: any = claim.area;
      // Verificar si el área existe y es interna
      if (area && area.isInternal) {
          // Si tiene un área padre, mostrar esa en su lugar
          if (area.parentArea) {
              claim.area = area.parentArea;
          } 
          // Si no hay área padre, se mantiene como está
      }
      return claim;
  }

  
  // Obtiene historialbios de un reclamo
  async getHistory(id: string) {
      return this.historyRepository.findByClaimId(id);
  }

  // Actualiza prioridad existente
  async update(id: string, updateClaimDto: UpdateClaimDto) {
    const session = await this.claimsRepository.startSession();
    session.startTransaction();

    try {
        const currentClaim = await this.claimsRepository.findById(id);
        
        // Prevenir la edición de cliente y proyecto
        delete (updateClaimDto as any).clientId;
        delete (updateClaimDto as any).projectId;
        delete (updateClaimDto as any).client;
        delete (updateClaimDto as any).project;

        const updateData: any = { ...updateClaimDto };
        let historyAction: HistoryAction | null = null;
        let description = 'Reclamo actualizado';
        let previousArea = currentClaim.area;
        let newArea = currentClaim.area;
        let previousAssignee = currentClaim.assignedTo;
        let newAssignee = currentClaim.assignedTo;
        let previousStatus = currentClaim.status;
        let newStatus = currentClaim.status;
        
        // Manejar cambio de área
        if (updateClaimDto.areaId && updateClaimDto.areaId !== currentClaim.area?.toString()) {
             const area = await this.areasRepository.findById(updateClaimDto.areaId);
             updateData.area = area._id;
             newArea = area as any;
             historyAction = HistoryAction.AREA_CHANGED;
             description = `Area changed from ${previousArea?.['name'] || 'None'} to ${area.name}`;
             
             // Buscar supervisores del nuevo Área
             const supervisors = await this.usersRepository.findAll({
                 role: UserRole.SUPERVISOR,
                 area: area._id
             });

             // Notificar a cada supervisor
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

        // Manejar cambio de asignación
        if (updateClaimDto.assignedTo && updateClaimDto.assignedTo !== currentClaim.assignedTo?.toString()) {
            const user = await this.usersRepository.findById(updateClaimDto.assignedTo);
            updateData.assignedTo = user._id;
            newAssignee = user as any;
            if (!historyAction) historyAction = HistoryAction.ASSIGNED; // Preferir acciones específicas
            description = `Asignado a ${user.name}`;
            
            // Cambio automático a EN_PROCESO si está PENDIENTE
            if (currentClaim.status === ClaimStatus.PENDING) {
                updateData.status = ClaimStatus.IN_PROCESS;
                newStatus = ClaimStatus.IN_PROCESS;
                historyAction = HistoryAction.STATUS_CHANGED; // Muestra cambio de estado + asignación
                description = `Asignado a ${user.name} y estado cambiado a ${ClaimStatus.IN_PROCESS}`;
            }
             
             // Enviar notificación
             this.notificationsService.notifyAssigneeChange(id, user.name, user.email, user._id.toString());
        }

        // Manejar cambio de estado
        if (updateClaimDto.status && updateClaimDto.status !== currentClaim.status) {
            updateData.status = updateClaimDto.status;
            newStatus = updateClaimDto.status;
            historyAction = HistoryAction.STATUS_CHANGED;
            description = `Estado cambiado a ${updateClaimDto.status}`;
            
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
        
        // Registrar en el historial si hubo un cambio significativo
        if (historyAction || updateClaimDto.resolutionSummary) {
             let performedBy: any = null;
             if (updateClaimDto.userId) {
                 performedBy = await this.usersRepository.findById(updateClaimDto.userId);
             }

             await this.historyRepository.create({
                 claim: updatedClaim,
                 action: historyAction || HistoryAction.COMMENT_ADDED, // Valor por defecto al actualizar información
                 description: updateClaimDto.resolutionSummary ? `Resolución: ${updateClaimDto.resolutionSummary}` : description,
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

  // Elimina reclamo (soft delete)o lógico)
  async remove(id: string) {
    return this.claimsRepository.softDelete(id);
  }
}
