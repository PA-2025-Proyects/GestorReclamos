import { Controller, Get, Post, Body, Patch, Param, Delete, Query, UseGuards, Request, ForbiddenException } from '@nestjs/common';
import { UsersService } from './users.service';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { UserRole } from './entities/user.entity';

@Controller('users')
@UseGuards(JwtAuthGuard, RolesGuard)
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Post()
  @Roles(UserRole.ADMIN, UserRole.SUPERVISOR)
  create(@Body() createUserDto: CreateUserDto, @Request() req) {
    if (req.user.role === UserRole.SUPERVISOR) {
        if (createUserDto.role !== UserRole.AGENT) {
            throw new ForbiddenException('Supervisors can only create Agents');
        }
        const areaId = req.user.area?._id || req.user.area;
        // Force area assignment
        createUserDto.area = areaId;
    }
    return this.usersService.create(createUserDto);
  }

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

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.usersService.findOne(id);
  }

  @Patch(':id')
  @Roles(UserRole.ADMIN, UserRole.SUPERVISOR)
  async update(@Param('id') id: string, @Body() updateUserDto: UpdateUserDto, @Request() req) {
    if (req.user.role === UserRole.SUPERVISOR) {
        const targetUser = await this.usersService.findOne(id);
        const areaId = req.user.area?._id || req.user.area;
        const targetAreaId = targetUser.area?._id ? targetUser.area._id.toString() : targetUser.area?.toString();
        const myAreaId = areaId ? areaId.toString() : '';

        if (targetUser.role !== UserRole.AGENT) {
             throw new ForbiddenException('Supervisors can only update Agents');
        }
        if (targetAreaId !== myAreaId) {
             throw new ForbiddenException('You can only update agents in your area');
        }
        
        // Prevent changing role to something else
        if (updateUserDto.role && updateUserDto.role !== UserRole.AGENT) {
             throw new ForbiddenException('Cannot change role');
        }
        // Prevent changing area
        if (updateUserDto.area && updateUserDto.area !== myAreaId) {
             throw new ForbiddenException('Cannot change area');
        }
    }
    return this.usersService.update(id, updateUserDto);
  }

  @Delete(':id')
  @Roles(UserRole.ADMIN, UserRole.SUPERVISOR)
  async remove(@Param('id') id: string, @Request() req) {
    if (req.user.role === UserRole.SUPERVISOR) {
        const targetUser = await this.usersService.findOne(id);
        const areaId = req.user.area?._id || req.user.area;
        const targetAreaId = targetUser.area?._id ? targetUser.area._id.toString() : targetUser.area?.toString();
        const myAreaId = areaId ? areaId.toString() : '';

        if (targetUser.role !== UserRole.AGENT) {
             throw new ForbiddenException('Supervisors can only delete Agents');
        }
        if (targetAreaId !== myAreaId) {
             throw new ForbiddenException('You can only delete agents in your area');
        }
    }
    return this.usersService.remove(id);
  }
}
