import { Module, forwardRef } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { ProjectsService } from './projects.service';
import { ProjectsController } from './projects.controller';
import { Project, ProjectSchema } from './entities/project.entity';
import { ProjectsRepository } from './repositories/projects.repository';
import { ClaimsModule } from '../claims/claims.module';
import { DeleteProjectUseCase } from './use-cases/delete-project.use-case';
import { CreateProjectUseCase } from './use-cases/create-project.use-case';
import { UpdateProjectUseCase } from './use-cases/update-project.use-case';
import { CreateProjectWithRoleUseCase } from './use-cases/create-with-role.use-case';
import { FindAllProjectsByRoleUseCase } from './use-cases/find-all-by-role.use-case';
import { UpdateProjectWithAuthorizationUseCase } from './use-cases/update-with-authorization.use-case';
import { RemoveProjectWithAuthorizationUseCase } from './use-cases/remove-with-authorization.use-case';

@Module({
  imports: [
    MongooseModule.forFeature([{ name: Project.name, schema: ProjectSchema }]),
    forwardRef(() => ClaimsModule),
  ],
  controllers: [ProjectsController],
  providers: [
    ProjectsService,
    ProjectsRepository,
    DeleteProjectUseCase,
    CreateProjectUseCase,
    UpdateProjectUseCase,
    CreateProjectWithRoleUseCase,
    FindAllProjectsByRoleUseCase,
    UpdateProjectWithAuthorizationUseCase,
    RemoveProjectWithAuthorizationUseCase,
  ],
  exports: [ProjectsService, ProjectsRepository],
})
export class ProjectsModule {}
