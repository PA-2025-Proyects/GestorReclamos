// Importaciones
import { Injectable, BadRequestException, Inject, forwardRef } from '@nestjs/common';
import { ProjectsRepository } from './repositories/projects.repository';
import { CreateProjectDto } from './dto/create-project.dto';
import { UpdateProjectDto } from './dto/update-project.dto';
import { ClaimsService } from '../claims/claims.service';
import { ClaimStatus } from '../claims/entities/claim.entity';

// Servicio para gestionar proyectos
@Injectable()
export class ProjectsService {
  constructor(
    private readonly projectsRepository: ProjectsRepository,
    @Inject(forwardRef(() => ClaimsService))
    private readonly claimsService: ClaimsService,
  ) {}

  // Crear un nuevo proyecto
  create(createProjectDto: CreateProjectDto) {
    return this.projectsRepository.create({
        ...createProjectDto,
        client: createProjectDto.clientId as any // Convertir ID a referencia
    });
  }

  // Obtener todos los proyectos con filtros opcionales
  async findAll(query: any = {}) {
    const filter: any = {};
    
    // Búsqueda por nombre o descripción
    if (query.search) {
        filter.$or = [
            { name: { $regex: query.search, $options: 'i' } },
            { description: { $regex: query.search, $options: 'i' } }
        ];
    }
    
    // Filtrar por tipo de proyecto
    if (query.type) {
        filter.type = query.type;
    }

    // Filtrar por cliente
    if (query.clientId) {
        filter.client = query.clientId;
    }

    return this.projectsRepository.findAll(filter);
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
    return this.projectsRepository.update(id, updateProjectDto);
  }

  // Eliminar un proyecto (borrado lógico)
  async remove(id: string) {
    // Verificar si hay reclamos sin resolver asociados al proyecto
    const claims = await this.claimsService.findAll({ projectId: id });
    const unresolvedClaims = claims.filter(claim => 
        claim.status !== ClaimStatus.RESOLVED
    );

    // No permitir eliminar si hay reclamos pendientes
    if (unresolvedClaims.length > 0) {
        throw new BadRequestException(
            `No se puede eliminar el proyecto porque tiene ${unresolvedClaims.length} reclamo(s) pendiente(s).`
        );
    }

    // Realizar borrado lógico
    return this.projectsRepository.softDelete(id);
  }
}
