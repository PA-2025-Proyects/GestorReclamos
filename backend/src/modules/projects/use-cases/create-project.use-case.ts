import { Injectable } from '@nestjs/common';
import { CreateProjectDto } from '../dto/create-project.dto';
import { ProjectsRepository } from '../repositories/projects.repository';

@Injectable()
export class CreateProjectUseCase {
  constructor(private readonly projectsRepository: ProjectsRepository) {}

  async execute(createProjectDto: CreateProjectDto): Promise<any> {
    const payload = {
      ...createProjectDto,
      client: createProjectDto.clientId as any,
    };
    return this.projectsRepository.create(payload);
  }
}
