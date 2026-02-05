// Importaciones
import {
  Injectable,
  NotFoundException,
  Inject,
  forwardRef,
} from '@nestjs/common';
import { CreateClaimDto } from './dto/create-claim.dto';
import { UpdateClaimDto } from './dto/update-claim.dto';
import { ClaimsRepository } from './repositories/claims.repository';
import { ClaimHistoryRepository } from './repositories/claim-history.repository';
import { AreasRepository } from '../areas/repositories/areas.repository';
import { UsersRepository } from '../users/repositories/users.repository';
import { UserRole } from '../users/entities/user.entity';
import { ClaimStatus, Claim } from './entities/claim.entity';
import { HistoryAction } from './entities/claim-history.entity';
import { AddFeedbackDto } from './dto/add-feedback.dto';
import { ProjectsRepository } from '../projects/repositories/projects.repository';
import { InternalCommentsRepository } from './repositories/internal-comments.repository';
import { CreateInternalCommentDto } from './dto/create-internal-comment.dto';
import { NotificationsService } from '../notifications/notifications.service';
import { buildClaimsFindParams } from './claims.filters';
import { maskInternalArea } from './claims.helpers';
import { ChangeClaimAreaUseCase } from './use-cases/change-area.use-case';
import { ChangeClaimAssigneeUseCase } from './use-cases/change-assignee.use-case';
import { ChangeClaimStatusUseCase } from './use-cases/change-status.use-case';
import { AddFeedbackAuthorizedUseCase } from './use-cases/add-feedback-authorized.use-case';
import { CreateWithRoleUseCase } from './use-cases/create-with-role.use-case';
import { FindAllByRoleUseCase } from './use-cases/find-all-by-role.use-case';
import { FindOneWithRoleUseCase } from './use-cases/find-one-with-role.use-case';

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
    private readonly changeClaimAreaUseCase: ChangeClaimAreaUseCase,
    private readonly changeClaimAssigneeUseCase: ChangeClaimAssigneeUseCase,
    private readonly changeClaimStatusUseCase: ChangeClaimStatusUseCase,
    private readonly addFeedbackAuthorizedUseCase: AddFeedbackAuthorizedUseCase,
    private readonly createWithRoleUseCase: CreateWithRoleUseCase,
    private readonly findAllByRoleUseCase: FindAllByRoleUseCase,
    private readonly findOneWithRoleUseCase: FindOneWithRoleUseCase,
  ) {}

  async addFeedbackAuthorized(
    id: string,
    user: { role: UserRole; userId: string },
    addFeedbackDto: AddFeedbackDto,
  ) {
    return this.addFeedbackAuthorizedUseCase.execute(id, user, addFeedbackDto);
  }

  // Agregar feedback
  async addFeedback(
    id: string,
    userId: string,
    addFeedbackDto: AddFeedbackDto,
  ) {
    const claim = await this.claimsRepository.findById(id);
    const user = await this.usersRepository.findById(userId);

    const updatedClaim = await this.claimsRepository.update(id, {
      feedback: addFeedbackDto.feedback,
      feedbackRating: addFeedbackDto.rating,
    } as any);

    await this.historyRepository.create({
      claim: claim,
      action: HistoryAction.FEEDBACK_ADDED,
      description: `Feedback agregado: ${addFeedbackDto.rating}/5`,
      performedBy: user as any,
    });

    return updatedClaim;
  }

  // Verifica permisos
  async addInternalComment(
    claimId: string,
    userId: string,
    createCommentDto: CreateInternalCommentDto,
  ) {
    const claim = await this.claimsRepository.findById(claimId);
    const user = await this.usersRepository.findById(userId);

    const comment = await this.commentsRepository.create({
      claim: claim._id,
      user: user._id,
      message: createCommentDto.message,
      attachments: createCommentDto.attachments || [],
    });

    // Historial de comentarios deshabilitado

    return comment;
  }

  // Obtiene comentarios de un reclamo
  async getInternalComments(claimId: string) {
    return this.commentsRepository.findByClaimId(claimId);
  }

  async createWithRole(
    createClaimDto: CreateClaimDto,
    role: UserRole,
    userId: string,
  ) {
    return this.createWithRoleUseCase.execute(createClaimDto, role, userId);
  }

  // Crea reclamo
  async create(createClaimDto: CreateClaimDto) {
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

  async findAllByRole(query: any = {}, user: any) {
    return this.findAllByRoleUseCase.execute(query, user);
  }

  // Obtiene reclamos
  async findAll(query: any = {}) {
    const subAreasForAreaId =
      query.areaId ? (await this.areasRepository.findSubAreas(query.areaId)).map((a) => a._id) : [];
    const subAreasForAreaIdOrNull =
      query.areaIdOrNull && query.areaIdOrNull !== 'null'
        ? (await this.areasRepository.findSubAreas(query.areaIdOrNull)).map((a) => a._id)
        : [];

    const { filter, sort } = buildClaimsFindParams(query, subAreasForAreaId, subAreasForAreaIdOrNull);
    const claims = await this.claimsRepository.findAll(filter, sort);

    if (query.maskInternalAreas) {
      return claims.map((claim) => maskInternalArea(claim));
    }

    return claims;
  }

  async findOneWithRole(id: string, user: any) {
    return this.findOneWithRoleUseCase.execute(id, user);
  }

  // Obtiene por ID
  async findOne(id: string, options: { maskInternalAreas?: boolean } = {}) {
    const claim = await this.claimsRepository.findById(id);

    if (options.maskInternalAreas) {
      return maskInternalArea(claim);
    }

    return claim;
  }

  // Obtiene historialbios de un reclamo
  async getHistory(id: string) {
    return this.historyRepository.findByClaimId(id);
  }

  // Actualiza prioridad existente
  async update(id: string, updateClaimDto: UpdateClaimDto) {
    return this.claimsRepository.withTransaction(async (session) => {
      const currentClaim = await this.claimsRepository.findById(id);

      // Prevenir la edición de cliente y proyecto
      delete (updateClaimDto as any).clientId;
      delete (updateClaimDto as any).projectId;
      delete (updateClaimDto as any).client;
      delete (updateClaimDto as any).project;

      const updateData: any = { ...updateClaimDto };
      let historyAction: HistoryAction | null = null;
      let description = 'Reclamo actualizado';
      const previousArea = currentClaim.area;
      let newArea = currentClaim.area;
      const previousAssignee = currentClaim.assignedTo;
      let newAssignee = currentClaim.assignedTo;
      const previousStatus = currentClaim.status;
      let newStatus = currentClaim.status;

      const areaResult = await this.changeClaimAreaUseCase.execute({
        claimId: id,
        currentClaim,
        areaId: updateClaimDto.areaId,
      });
      if (areaResult) {
        updateData.area = areaResult.updatePatch.area;
        newArea = areaResult.historyData.newArea;
        historyAction = areaResult.historyData.action;
        description = areaResult.historyData.description;
      }

      const assigneeResult = await this.changeClaimAssigneeUseCase.execute({
        claimId: id,
        currentClaim,
        assignedTo: updateClaimDto.assignedTo,
      });
      if (assigneeResult) {
        Object.assign(updateData, assigneeResult.updatePatch);
        newAssignee = assigneeResult.historyData.newAssignee;
        newStatus = assigneeResult.historyData.newStatus;
        if (!historyAction) historyAction = assigneeResult.historyData.action;
        description = assigneeResult.historyData.description;
      }

      const statusResult = await this.changeClaimStatusUseCase.execute({
        currentClaim,
        status: updateClaimDto.status as any,
        userId: updateClaimDto.userId,
      });
      if (statusResult) {
        Object.assign(updateData, statusResult.updatePatch);
        newStatus = statusResult.historyData.newStatus;
        historyAction = statusResult.historyData.action;
        description = statusResult.historyData.description;
      }

      const updatedClaim = await this.claimsRepository.update(
        id,
        updateData,
        session,
      );

      // Registrar en el historial si hubo un cambio significativo
      if (historyAction || updateClaimDto.resolutionSummary) {
        let performedBy: any = null;
        if (updateClaimDto.userId) {
          performedBy = await this.usersRepository.findById(
            updateClaimDto.userId,
          );
        }

        await this.historyRepository.create(
          {
            claim: updatedClaim,
            action: historyAction || HistoryAction.COMMENT_ADDED, // Valor por defecto al actualizar información
            description: updateClaimDto.resolutionSummary
              ? `Resolución: ${updateClaimDto.resolutionSummary}`
              : description,
            performedBy: performedBy,
            previousArea: previousArea as any,
            newArea: newArea as any,
            previousAssignee: previousAssignee as any,
            newAssignee: newAssignee as any,
            previousStatus: previousStatus,
            newStatus: newStatus,
          },
          session,
        );
      }
      return updatedClaim;
    });
  }

  // Elimina reclamo (soft delete)o lógico)
  async remove(id: string) {
    return this.claimsRepository.softDelete(id);
  }
}
