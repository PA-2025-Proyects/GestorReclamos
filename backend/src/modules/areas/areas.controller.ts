// Importaciones
import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Query,
  UseGuards,
  Request,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
  ApiQuery,
} from '@nestjs/swagger';
import { AreasService } from './areas.service';
import { CreateAreaDto } from './dto/create-area.dto';
import { UpdateAreaDto } from './dto/update-area.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { UserRole } from '../users/entities/user.entity';

// Controlador de áreas
@ApiTags('Areas')
@ApiBearerAuth()
@Controller('areas')
@UseGuards(JwtAuthGuard, RolesGuard)
export class AreasController {
  constructor(private readonly areasService: AreasService) {}

  // Crea área (solo ADMIN)
  @Post()
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'Crear área (Admin)' })
  @ApiResponse({ status: 201, description: 'Área creada.' })
  @ApiResponse({ status: 403, description: 'Prohibido (Roles insuficientes).' })
  @ApiResponse({ status: 409, description: 'Conflicto: área existente.' })
  create(@Body() createAreaDto: CreateAreaDto) {
    return this.areasService.create(createAreaDto);
  }

  // Obtiene áreas públicas
  @Get('public')
  @ApiOperation({ summary: 'Listar áreas públicas' })
  @ApiResponse({ status: 200, description: 'Listado de áreas públicas.' })
  findAllPublic() {
    return this.areasService.findAllPublic();
  }

  // Obtiene áreas
  @Get()
  @ApiOperation({ summary: 'Listar áreas (según rol)' })
  @ApiQuery({ name: 'search', required: false, description: 'Texto de búsqueda' })
  @ApiResponse({ status: 200, description: 'Listado de áreas.' })
  findAll(@Query() query: any, @Request() req) {
    return this.areasService.findAllByRole(query, req.user);
  }

  // Obtiene por ID
  @Get(':id')
  @ApiOperation({ summary: 'Obtener área por ID' })
  @ApiResponse({ status: 200, description: 'Área encontrada.' })
  findOne(@Param('id') id: string) {
    return this.areasService.findOne(id);
  }

  // Actualiza área (solo ADMIN)
  @Patch(':id')
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'Actualizar área (Admin)' })
  @ApiResponse({ status: 200, description: 'Área actualizada.' })
  @ApiResponse({ status: 403, description: 'Prohibido (Roles insuficientes).' })
  update(@Param('id') id: string, @Body() updateAreaDto: UpdateAreaDto) {
    return this.areasService.update(id, updateAreaDto);
  }

  // Elimina área (solo ADMIN, soft delete)
  @Delete(':id')
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'Eliminar área (Admin)' })
  @ApiResponse({ status: 200, description: 'Área eliminada.' })
  @ApiResponse({ status: 403, description: 'Prohibido (Roles insuficientes).' })
  remove(@Param('id') id: string) {
    return this.areasService.remove(id);
  }
}
