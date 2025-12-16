import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, Request, Query, ForbiddenException } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth, ApiQuery } from '@nestjs/swagger';
import { ClaimsService } from './claims.service';
import { CreateClaimDto } from './dto/create-claim.dto';
import { UpdateClaimDto } from './dto/update-claim.dto';
import { AddFeedbackDto } from './dto/add-feedback.dto';
import { CreateInternalCommentDto } from './dto/create-internal-comment.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { ClaimsMapper } from './claims.mapper';
import { UserRole } from '../users/entities/user.entity';

// Controlador de reclamos
@ApiTags('Claims')
@ApiBearerAuth()
@Controller('claims')
export class ClaimsController {
  constructor(
    private readonly claimsService: ClaimsService,
    private readonly claimsMapper: ClaimsMapper
  ) {}

  // Agregar feedback (solo CLIENTE)
  @Post(':id/feedback')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.CLIENT)
  @ApiOperation({ summary: 'Agregar feedback (Cliente)' })
  @ApiResponse({ status: 201, description: 'Feedback agregado.' })
  async addFeedback(@Param('id') id: string, @Body() addFeedbackDto: AddFeedbackDto, @Request() req) {
      if (req.user.role === UserRole.CLIENT) {
          const claim = await this.claimsService.findOne(id);
          
          // Obtener ID del cliente
          const clientId = req.user.userId;
          
          // Comparar IDs de cliente
          const claimClientId = (claim.client as any)._id ? (claim.client as any)._id.toString() : claim.client.toString();
          
          if (!clientId || claimClientId !== clientId) {
              throw new ForbiddenException('Solo puedes dejar feedback en tus propios reclamos');
          }
      }
      return this.claimsService.addFeedback(id, req.user.userId, addFeedbackDto);
  }

  // Agregar comentario interno (solo personal autorizado)
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.AGENT, UserRole.SUPERVISOR)
  @Post(':id/comments')
  @ApiOperation({ summary: 'Agregar comentario interno' })
  addInternalComment(@Param('id') id: string, @Body() createCommentDto: CreateInternalCommentDto, @Request() req) {
      return this.claimsService.addInternalComment(id, req.user.userId, createCommentDto);
  }

  // Obtener comentarios (solo personal autorizado)
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.AGENT, UserRole.SUPERVISOR)
  @Get(':id/comments')
  @ApiOperation({ summary: 'Obtener comentarios internos' })
  getInternalComments(@Param('id') id: string) {
      return this.claimsService.getInternalComments(id);
  }

  // Crear reclamo
  @Post()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @ApiOperation({ summary: 'Crear reclamo' })
  @ApiResponse({ status: 201, description: 'Reclamo creado.' })
  async create(@Body() createClaimDto: CreateClaimDto, @Request() req) {
    if (req.user.role === UserRole.CLIENT) {
        // Asignar ID de cliente autenticado
        createClaimDto.clientId = req.user.userId;
    }
    return this.claimsService.create(createClaimDto);
  }

  // Obtener reclamos con filtros
  @Get()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @ApiOperation({ summary: 'Listar reclamos (con filtros)' })
  @ApiQuery({ name: 'status', required: false, description: 'Filtrar por estado' })
  @ApiQuery({ name: 'priority', required: false, description: 'Filtrar por prioridad' })
  async findAll(@Query() query: any, @Request() req) {
    if (req.user.role === UserRole.CLIENT) {
        // Filtrar por cliente
        query.clientId = req.user.userId;
        query.maskInternalAreas = true;
    }

    if (req.user.role === UserRole.AGENT) {
        // Filtrar por área del agente
        const areaId = req.user.area?._id || req.user.area;
        if (areaId) {
            query.areaId = areaId.toString();
        } else {
            // Usar ID inválido si no hay área
            console.warn(`Usuario ${req.user.email} (Rol: ${req.user.role}) no tiene área asignada.`);
            query.areaId = "000000000000000000000000"; // ID inválido para no devolver resultados
        }
    } else if (req.user.role === UserRole.SUPERVISOR) {
        // Filtros para supervisores
        const areaId = req.user.area?._id || req.user.area;
        if (areaId) {
            query.areaIdOrNull = areaId.toString();
        } else {
             console.warn(`Supervisor ${req.user.email} no tiene área asignada.`);
             // Mostrar solo reclamos sin área
             query.areaIdOrNull = "null";
        }
    }

    return this.claimsService.findAll(query);
  }

  // Obtener reclamo por ID
  @Get(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  async findOne(@Param('id') id: string, @Request() req) {
    const options: any = {};
    
    // Vista por defecto para clientes o usuarios no autenticados
    if (!req.user || req.user.role === UserRole.CLIENT) {
        options.maskInternalAreas = true;
    }
    return this.claimsService.findOne(id, options);
  }

  // Obtener historial de cambios de un reclamo
  @Get(':id/history')
  getHistory(@Param('id') id: string) {
      return this.claimsService.getHistory(id);
  }

  // Actualizar reclamo (solo ADMIN, AGENTE, SUPERVISOR)
  @Patch(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.AGENT, UserRole.SUPERVISOR)
  update(@Param('id') id: string, @Body() updateClaimDto: UpdateClaimDto) {
    return this.claimsService.update(id, updateClaimDto);
  }

  // Eliminar reclamo (solo ADMIN)
  @Delete(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  remove(@Param('id') id: string) {
    return this.claimsService.remove(id);
  }
}
