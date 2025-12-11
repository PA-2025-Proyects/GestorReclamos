import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, Request, ForbiddenException, Query } from '@nestjs/common';
import { ProjectsService } from './projects.service';
import { CreateProjectDto } from './dto/create-project.dto';
import { UpdateProjectDto } from './dto/update-project.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { UserRole } from '../users/entities/user.entity';

@Controller('projects')
@UseGuards(JwtAuthGuard, RolesGuard)
export class ProjectsController {
  constructor(
    private readonly projectsService: ProjectsService
  ) {}

  @Post()
  @Roles(UserRole.ADMIN, UserRole.SUPERVISOR, UserRole.AGENT, UserRole.CLIENT)
  async create(@Body() createProjectDto: CreateProjectDto, @Request() req) {
    if (req.user.role === UserRole.CLIENT) {
        // Use the logged-in user's ID as the client
        createProjectDto.clientId = req.user.userId;
    }
    return this.projectsService.create(createProjectDto);
  }

  @Get()
  async findAll(@Query() query: any, @Request() req) {
    if (req.user.role === UserRole.CLIENT) {
        query.clientId = req.user.userId;
    }
    return this.projectsService.findAll(query);
  }

  @Get('client/:clientId')
  findByClient(@Param('clientId') clientId: string) {
      return this.projectsService.findByClient(clientId);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.projectsService.findOne(id);
  }

  @Patch(':id')
  @Roles(UserRole.ADMIN, UserRole.SUPERVISOR, UserRole.CLIENT)
  async update(@Param('id') id: string, @Body() updateProjectDto: UpdateProjectDto, @Request() req) {
    if (req.user.role === UserRole.CLIENT) {
        // Ensure the project belongs to the client
        const project = await this.projectsService.findOne(id);
        const clientId = (project.client as any)._id ? (project.client as any)._id.toString() : project.client.toString();
        
        if (clientId !== req.user.userId) {
            throw new ForbiddenException('You can only edit your own projects');
        }
        // Prevent changing the client owner
        delete updateProjectDto.clientId;
    }
    return this.projectsService.update(id, updateProjectDto);
  }

  @Delete(':id')
  @Roles(UserRole.ADMIN)
  remove(@Param('id') id: string) {
    return this.projectsService.remove(id);
  }
}
