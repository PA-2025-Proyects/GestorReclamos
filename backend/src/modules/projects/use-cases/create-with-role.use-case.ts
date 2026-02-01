import { Injectable } from '@nestjs/common';
import { CreateProjectDto } from '../dto/create-project.dto';
import { UserRole } from '../../users/entities/user.entity';
import { CreateProjectUseCase } from './create-project.use-case';

@Injectable()
export class CreateProjectWithRoleUseCase {
  constructor(private readonly createProjectUseCase: CreateProjectUseCase) {}

  async execute(dto: CreateProjectDto, role: UserRole, userId: string) {
    if (role === UserRole.CLIENT) {
      (dto as any).clientId = userId;
    }
    return this.createProjectUseCase.execute(dto);
  }
}
