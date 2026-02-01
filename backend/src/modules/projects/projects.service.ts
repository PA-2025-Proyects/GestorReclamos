// Importaciones
import {
  Injectable,
} from '@nestjs/common';
import { ProjectsRepository } from './repositories/projects.repository';
import { CreateProjectDto } from './dto/create-project.dto';
import { UpdateProjectDto } from './dto/update-project.dto';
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
    private readonly deleteProjectUseCase: DeleteProjectUseCase,
    private readonly createProjectUseCase: CreateProjectUseCase,
    private readonly updateProjectUseCase: UpdateProjectUseCase,
    private readonly createProjectWithRoleUseCase: CreateProjectWithRoleUseCase,
    private readonly findAllProjectsByRoleUseCase: FindAllProjectsByRoleUseCase,
    private readonly updateProjectWithAuthorizationUseCase: UpdateProjectWithAuthorizationUseCase,
    private readonly removeProjectWithAuthorizationUseCase: RemoveProjectWithAuthorizationUseCase,
  ) {}

  // Crear un nuevo proyecto
  create(createProjectDto: CreateProjectDto) {
    return this.createProjectUseCase.execute(createProjectDto);
  }

  createWithRole(createProjectDto: CreateProjectDto, role: any, userId: string) {
    return this.createProjectWithRoleUseCase.execute(createProjectDto, role, userId);
  }

  // Obtener todos los proyectos con filtros opcionales
  async findAll(query: any = {}) {
    const filter = buildProjectsFilter(query);
    return this.projectsRepository.findAll(filter);
  }

  async findAllByRole(query: any = {}, user: any) {
    return this.findAllProjectsByRoleUseCase.execute(query, user);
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

  updateWithAuthorization(id: string, updateProjectDto: UpdateProjectDto, role: any, userId: string) {
    return this.updateProjectWithAuthorizationUseCase.execute(id, updateProjectDto, role, userId);
  }

  // Eliminar un proyecto (borrado lógico)
  async remove(id: string) {
    return this.deleteProjectUseCase.execute(id);
  }

  async removeWithAuthorization(id: string, role: any, userId: string) {
    return this.removeProjectWithAuthorizationUseCase.execute(id, role, userId);
  }
}
