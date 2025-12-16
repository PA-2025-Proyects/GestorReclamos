// Importaciones
import { Controller, Get, Post, Body, Patch, Param, Delete, Query, UseGuards, Request } from '@nestjs/common';
import { AreasService } from './areas.service';
import { CreateAreaDto } from './dto/create-area.dto';
import { UpdateAreaDto } from './dto/update-area.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { UserRole } from '../users/entities/user.entity';

// Controlador de áreas
@Controller('areas')
@UseGuards(JwtAuthGuard, RolesGuard)
export class AreasController {
  constructor(private readonly areasService: AreasService) {}

  // Crea área (solo ADMIN)
  @Post()
  @Roles(UserRole.ADMIN)
  create(@Body() createAreaDto: CreateAreaDto) {
    return this.areasService.create(createAreaDto);
  }

  // Obtiene áreas públicas
  @Get('public')
  findAllPublic() {
    return this.areasService.findAllPublic();
  }

  // Obtiene áreas
  @Get()
  findAll(@Query() query: any, @Request() req) {
    if (req.user.role === UserRole.CLIENT) {
        return this.areasService.findAllPublic();
    }
    return this.areasService.findAll();
  }

  // Obtiene por ID
  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.areasService.findOne(id);
  }

  // Actualiza área (solo ADMIN)
  @Patch(':id')
  @Roles(UserRole.ADMIN)
  update(@Param('id') id: string, @Body() updateAreaDto: UpdateAreaDto) {
    return this.areasService.update(id, updateAreaDto);
  }

  // Elimina área (solo ADMIN, soft delete)
  @Delete(':id')
  @Roles(UserRole.ADMIN)
  remove(@Param('id') id: string) {
    return this.areasService.remove(id);
  }
}
