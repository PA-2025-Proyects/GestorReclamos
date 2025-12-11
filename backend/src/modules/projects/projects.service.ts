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

  async findAll(query: any = {}) {
    const filter: any = {};
    if (query.search) {
        filter.$or = [
            { name: { $regex: query.search, $options: 'i' } },
            { description: { $regex: query.search, $options: 'i' } }
        ];
    }
    
    if (query.type) {
        filter.type = query.type;
    }

    if (query.clientId) {
        filter.client = query.clientId;
    }

    return this.projectsRepository.findAll(filter);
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
