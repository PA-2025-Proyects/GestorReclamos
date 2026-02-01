import { Module, forwardRef } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { ClaimsService } from './claims.service';
import { ClaimsController } from './claims.controller';
import { Claim, ClaimSchema } from './entities/claim.entity';
import {
  ClaimHistory,
  ClaimHistorySchema,
} from './entities/claim-history.entity';
import {
  InternalComment,
  InternalCommentSchema,
} from './entities/internal-comment.entity';
import { ClaimsRepository } from './repositories/claims.repository';
import { ClaimHistoryRepository } from './repositories/claim-history.repository';
import { InternalCommentsRepository } from './repositories/internal-comments.repository';
import { AreasModule } from '../areas/areas.module';
import { UsersModule } from '../users/users.module';
import { ProjectsModule } from '../projects/projects.module';

import { ClaimsMapper } from './claims.mapper';
import { ChangeClaimAreaUseCase } from './use-cases/change-area.use-case';
import { ChangeClaimAssigneeUseCase } from './use-cases/change-assignee.use-case';
import { ChangeClaimStatusUseCase } from './use-cases/change-status.use-case';
import { AddFeedbackAuthorizedUseCase } from './use-cases/add-feedback-authorized.use-case';
import { CreateWithRoleUseCase } from './use-cases/create-with-role.use-case';
import { FindAllByRoleUseCase } from './use-cases/find-all-by-role.use-case';
import { FindOneWithRoleUseCase } from './use-cases/find-one-with-role.use-case';
import { CreateClaimUseCase } from './use-cases/create-claim.use-case';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Claim.name, schema: ClaimSchema },
      { name: ClaimHistory.name, schema: ClaimHistorySchema },
      { name: InternalComment.name, schema: InternalCommentSchema },
    ]),
    AreasModule,
    UsersModule,
    forwardRef(() => ProjectsModule),
  ],
  controllers: [ClaimsController],
  providers: [
    ClaimsService,
    ClaimsRepository,
    ClaimHistoryRepository,
    InternalCommentsRepository,
    ClaimsMapper,
    ChangeClaimAreaUseCase,
    ChangeClaimAssigneeUseCase,
    ChangeClaimStatusUseCase,
    AddFeedbackAuthorizedUseCase,
    CreateClaimUseCase,
    CreateWithRoleUseCase,
    FindAllByRoleUseCase,
    FindOneWithRoleUseCase,
  ],
  exports: [ClaimsService, ClaimsRepository],
})
export class ClaimsModule {}
