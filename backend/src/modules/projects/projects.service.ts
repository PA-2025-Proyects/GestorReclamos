import { Injectable } from '@nestjs/common';
import { ProjectsRepository } from './repositories/projects.repository';
import { CreateProjectDto } from './dto/create-project.dto';
import { UpdateProjectDto } from './dto/update-project.dto';

@Injectable()
export class ProjectsService {
  constructor(private readonly projectsRepository: ProjectsRepository) {}

  create(createProjectDto: CreateProjectDto) {
    return this.projectsRepository.create({
        ...createProjectDto,
        client: createProjectDto.clientId as any // Pass ID as ref
    });
  }

  findAll() {
    return this.projectsRepository.findAll();
  }

  findOne(id: string) {
    return this.projectsRepository.findById(id);
  }
  
  findByClient(clientId: string) {
      return this.projectsRepository.findByClientId(clientId);
  }

  update(id: string, updateProjectDto: UpdateProjectDto) {
    return this.projectsRepository.update(id, updateProjectDto);
  }

  remove(id: string) {
    return this.projectsRepository.softDelete(id);
  }
}
