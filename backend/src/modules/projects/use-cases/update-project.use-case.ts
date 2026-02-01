import { Injectable } from '@nestjs/common';
import { UpdateProjectDto } from '../dto/update-project.dto';
import { ProjectsRepository } from '../repositories/projects.repository';

@Injectable()
export class UpdateProjectUseCase {
  constructor(private readonly projectsRepository: ProjectsRepository) {}

  async execute(id: string, updateProjectDto: UpdateProjectDto): Promise<any> {
    const patch = { ...updateProjectDto };
    return this.projectsRepository.update(id, patch);
  }
}
