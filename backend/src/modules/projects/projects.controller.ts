// Importaciones
import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseGuards,
  Request,
  Query,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
  ApiQuery,
} from '@nestjs/swagger';
import { ProjectsService } from './projects.service';
import { CreateProjectDto } from './dto/create-project.dto';
import { UpdateProjectDto } from './dto/update-project.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { UserRole } from '../users/entities/user.entity';

// Controlador de proyectos
@ApiTags('Projects')
@ApiBearerAuth()
@Controller('projects')
@UseGuards(JwtAuthGuard, RolesGuard)
export class ProjectsController {
  constructor(
    private readonly projectsService: ProjectsService,
  ) {}

  // Crea un proyecto
  @Post()
  @Roles(UserRole.ADMIN, UserRole.AGENT, UserRole.CLIENT)
  @ApiOperation({ summary: 'Crear proyecto' })
  @ApiResponse({ status: 201, description: 'Proyecto creado.' })
  async create(@Body() createProjectDto: CreateProjectDto, @Request() req) {
    return this.projectsService.createWithRole(
      createProjectDto,
      req.user.role,
      req.user.userId,
    );
  }

  // Obtiene proyectos
  @Get()
  @ApiOperation({ summary: 'Listar proyectos' })
  @ApiQuery({
    name: 'clientId',
    required: false,
    description: 'Filtrar por ID de cliente',
  })
  async findAll(@Query() query: any, @Request() req) {
    return this.projectsService.findAllByRole(query, req.user);
  }

  // Busca proyectos por cliente
  @Get('client/:clientId')
  @ApiOperation({ summary: 'Listar proyectos de un cliente específico' })
  findByClient(@Param('clientId') clientId: string) {
    return this.projectsService.findByClient(clientId);
  }

  // Obtiene un proyecto por ID
  @Get(':id')
  @ApiOperation({ summary: 'Obtener proyecto por ID' })
  @ApiResponse({ status: 200, description: 'Proyecto encontrado.' })
  @ApiResponse({ status: 404, description: 'Proyecto no encontrado.' })
  findOne(@Param('id') id: string) {
    return this.projectsService.findOne(id);
  }

  // Actualiza un proyecto
  @Patch(':id')
  @Roles(UserRole.ADMIN, UserRole.CLIENT)
  @ApiOperation({ summary: 'Actualizar proyecto' })
  async update(
    @Param('id') id: string,
    @Body() updateProjectDto: UpdateProjectDto,
    @Request() req,
  ) {
    return this.projectsService.updateWithAuthorization(
      id,
      updateProjectDto,
      req.user.role,
      req.user.userId,
    );
  }

  // Elimina un proyecto
  @Delete(':id')
  @Roles(UserRole.ADMIN, UserRole.CLIENT)
  @ApiOperation({ summary: 'Eliminar proyecto' })
  async remove(@Param('id') id: string, @Request() req) {
    return this.projectsService.removeWithAuthorization(
      id,
      req.user.role,
      req.user.userId,
    );
  }
}
