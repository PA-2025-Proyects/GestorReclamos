// Importaciones
import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, Request, ForbiddenException, Query, Inject, forwardRef } from '@nestjs/common';
import { ProjectsService } from './projects.service';
import { CreateProjectDto } from './dto/create-project.dto';
import { UpdateProjectDto } from './dto/update-project.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { UserRole } from '../users/entities/user.entity';
import { ClaimsService } from '../claims/claims.service';
import { ClaimStatus } from '../claims/entities/claim.entity';

// Controlador de proyectos
@Controller('proyectos')
@UseGuards(JwtAuthGuard, RolesGuard)
export class ProjectsController {
  constructor(
    private readonly projectsService: ProjectsService,
    @Inject(forwardRef(() => ClaimsService))
    private readonly claimsService: ClaimsService
  ) {}

  // Crea un proyecto
  @Post()
  @Roles(UserRole.ADMIN, UserRole.AGENT, UserRole.CLIENT)
  async create(@Body() createProjectDto: CreateProjectDto, @Request() req) {
    if (req.user.role === UserRole.CLIENT) {
        // Usar el ID del usuario autenticado como cliente
        createProjectDto.clientId = req.user.userId;
    }
    return this.projectsService.create(createProjectDto);
  }

  // Obtiene proyectos
  @Get()
  async findAll(@Query() query: any, @Request() req) {
    // Los clientes solo ven sus propios proyectos
    if (req.user.role === UserRole.CLIENT) {
        query.clientId = req.user.userId;
    }
    return this.projectsService.findAll(query);
  }

  // Busca proyectos por cliente
  @Get('cliente/:clientId')
  findByClient(@Param('clientId') clientId: string) {
      return this.projectsService.findByClient(clientId);
  }

  // Obtiene un proyecto por ID
  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.projectsService.findOne(id);
  }

  // Actualiza un proyecto
  @Patch(':id')
  @Roles(UserRole.ADMIN, UserRole.CLIENT)
  async update(@Param('id') id: string, @Body() updateProjectDto: UpdateProjectDto, @Request() req) {
    if (req.user.role === UserRole.CLIENT) {
        // Verificar que el proyecto pertenezca al cliente
        const project = await this.projectsService.findOne(id);
        const clientId = (project.client as any)._id ? (project.client as any)._id.toString() : project.client.toString();
        
        if (clientId !== req.user.userId) {
            throw new ForbiddenException('Solo puedes editar tus propios proyectos');
        }
        // Prevenir el cambio de propietario
        delete updateProjectDto.clientId;
    }
    return this.projectsService.update(id, updateProjectDto);
  }

  // Elimina un proyecto
  @Delete(':id')
  @Roles(UserRole.ADMIN, UserRole.CLIENT)
  async remove(@Param('id') id: string, @Request() req) {
    if (req.user.role === UserRole.CLIENT) {
        // Verificar que el proyecto pertenezca al cliente
        const project = await this.projectsService.findOne(id);
        const clientId = (project.client as any)._id ? (project.client as any)._id.toString() : project.client.toString();
        
        if (clientId !== req.user.userId) {
            throw new ForbiddenException('Solo puedes eliminar tus propios proyectos');
        }

        // Verificar que no tenga reclamos pendientes
        const unresolvedClaims = await this.claimsService.findAll({
            projectId: id,
            status: { $ne: ClaimStatus.RESOLVED }
        });
        
        if (unresolvedClaims.length > 0) {
            throw new ForbiddenException('No se puede eliminar el proyecto con reclamos pendientes');
        }
    }
    return this.projectsService.remove(id);
  }
}
