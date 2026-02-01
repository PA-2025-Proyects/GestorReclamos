// Importaciones
import {
  Injectable,
  Inject,
  forwardRef,
} from '@nestjs/common';
import { ProjectsRepository } from './repositories/projects.repository';
import { CreateProjectDto } from './dto/create-project.dto';
import { UpdateProjectDto } from './dto/update-project.dto';
import { ClaimsService } from '../claims/claims.service';
import { buildProjectsFilter } from './projects.filters';
import { DeleteProjectUseCase } from './use-cases/delete-project.use-case';
import { CreateProjectUseCase } from './use-cases/create-project.use-case';
import { UpdateProjectUseCase } from './use-cases/update-project.use-case';
import { CreateProjectWithRoleUseCase } from './use-cases/create-with-role.use-case';
import { FindAllProjectsByRoleUseCase } from './use-cases/find-all-by-role.use-case';
import { UpdateProjectWithAuthorizationUseCase } from './use-cases/update-with-authorization.use-case';
import { RemoveProjectWithAuthorizationUseCase } from './use-cases/remove-with-authorization.use-case';

// Servicio para gestionar proyectos
@Injectable()
export class ProjectsService {
  constructor(
    private readonly projectsRepository: ProjectsRepository,
    @Inject(forwardRef(() => ClaimsService))
    private readonly claimsService: ClaimsService,
    private readonly deleteProjectUseCase: DeleteProjectUseCase,
    private readonly createProjectUseCase: CreateProjectUseCase,
    private readonly updateProjectUseCase: UpdateProjectUseCase,
    private readonly createWithRoleUseCase: CreateProjectWithRoleUseCase,
    private readonly findAllByRoleUseCase: FindAllProjectsByRoleUseCase,
    private readonly updateWithAuthorizationUseCase: UpdateProjectWithAuthorizationUseCase,
    private readonly removeWithAuthorizationUseCase: RemoveProjectWithAuthorizationUseCase,
  ) {}

  // Crear un nuevo proyecto
  create(createProjectDto: CreateProjectDto) {
    return this.createProjectUseCase.execute(createProjectDto);
  }

  // Crear proyecto respetando reglas por rol
  createWithRole(createProjectDto: CreateProjectDto, role: any, userId: string) {
    return this.createWithRoleUseCase.execute(createProjectDto, role, userId);
  }

  // Obtener todos los proyectos con filtros opcionales
  async findAll(query: any = {}) {
    const filter = buildProjectsFilter(query);
    return this.projectsRepository.findAll(filter);
  }

  // Obtener proyectos según rol del usuario
  async findAllByRole(query: any = {}, user: any) {
    return this.findAllByRoleUseCase.execute(query, user);
  }

  // Obtener un proyecto por su ID
  findOne(id: string) {
    return this.projectsRepository.findById(id);
  }

  // Obtener proyectos por ID de cliente
  findByClient(clientId: string) {
    return this.projectsRepository.findByClientId(clientId);
  }

  // Actualizar un proyecto existente
  update(id: string, updateProjectDto: UpdateProjectDto) {
    return this.updateProjectUseCase.execute(id, updateProjectDto);
  }

  // Actualizar proyecto con reglas de autorización
  updateWithAuthorization(
    id: string,
    updateProjectDto: UpdateProjectDto,
    role: any,
    userId: string,
  ) {
    return this.updateWithAuthorizationUseCase.execute(id, updateProjectDto, role, userId);
  }

  // Eliminar un proyecto (borrado lógico)
  async remove(id: string) {
    return this.deleteProjectUseCase.execute(id);
  }

  // Eliminar proyecto con reglas de autorización
  async removeWithAuthorization(id: string, role: any, userId: string) {
    return this.removeWithAuthorizationUseCase.execute(id, role, userId);
  }
}
