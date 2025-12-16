// Importaciones
import { Controller, Get, Post, Body, Patch, Param, Delete, Query, UseGuards, Request, ForbiddenException } from '@nestjs/common';
import { UsersService } from './users.service';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { UserRole } from './entities/user.entity';

// Controlador de usuarios
@Controller('users')
@UseGuards(JwtAuthGuard, RolesGuard)
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  // Crea usuario
  @Post()
  @Roles(UserRole.ADMIN, UserRole.SUPERVISOR)
  create(@Body() createUserDto: CreateUserDto, @Request() req) {
    if (req.user.role === UserRole.SUPERVISOR) {
        if (createUserDto.role !== UserRole.AGENT) {
            throw new ForbiddenException('Los supervisores solo pueden crear Agentes');
        }
        const areaId = req.user.area?._id || req.user.area;
        // Asignar automáticamente el área del supervisor al nuevo agente
        createUserDto.area = areaId;
    }
    return this.usersService.create(createUserDto);
  }

  // Obtiene perfil actual
  @Get()
  @Roles(UserRole.ADMIN, UserRole.SUPERVISOR, UserRole.AGENT) 
  findAll(@Query() query: any, @Request() req) {
    if (req.user.role === UserRole.SUPERVISOR) {
        const areaId = req.user.area?._id || req.user.area;
        if (areaId) {
            query.area = areaId.toString();
        }
        query.role = UserRole.AGENT;
    }
    return this.usersService.findAll(query);
  }

  // Obtiene por ID
  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.usersService.findOne(id);
  }

  // Actualiza perfil actual existente
  @Patch(':id')
  @Roles(UserRole.ADMIN, UserRole.SUPERVISOR)
  async update(@Param('id') id: string, @Body() updateUserDto: UpdateUserDto, @Request() req) {
    if (req.user.role === UserRole.SUPERVISOR) {
        const targetUser = await this.usersService.findOne(id);
        const areaId = req.user.area?._id || req.user.area;
        const targetAreaId = targetUser.area?._id ? targetUser.area._id.toString() : targetUser.area?.toString();
        const myAreaId = areaId ? areaId.toString() : '';

        if (targetUser.role !== UserRole.AGENT) {
             throw new ForbiddenException('Los supervisores solo pueden actualizar Agentes');
        }
        if (targetAreaId !== myAreaId) {
             throw new ForbiddenException('Solo puedes actualizar agentes de tu área');
        }
        
        // Evitar que se cambie el rol a algo que no sea AGENTE
        if (updateUserDto.role && updateUserDto.role !== UserRole.AGENT) {
             throw new ForbiddenException('No puedes cambiar el rol');
        }
        // Evitar que se cambie el área
        if (updateUserDto.area && updateUserDto.area !== myAreaId) {
             throw new ForbiddenException('No puedes cambiar el área');
        }
    }
    return this.usersService.update(id, updateUserDto);
  }

  // Elimina usuario (soft delete o lógico)
  @Delete(':id')
  @Roles(UserRole.ADMIN, UserRole.SUPERVISOR)
  async remove(@Param('id') id: string, @Request() req) {
    if (req.user.role === UserRole.SUPERVISOR) {
        const targetUser = await this.usersService.findOne(id);
        const areaId = req.user.area?._id || req.user.area;
        const targetAreaId = targetUser.area?._id ? targetUser.area._id.toString() : targetUser.area?.toString();
        const myAreaId = areaId ? areaId.toString() : '';

        if (targetUser.role !== UserRole.AGENT) {
             throw new ForbiddenException('Los supervisores solo pueden eliminar Agentes');
        }
        if (targetAreaId !== myAreaId) {
             throw new ForbiddenException('Solo puedes eliminar agentes de tu área');
        }
    }
    return this.usersService.remove(id);
  }
}
