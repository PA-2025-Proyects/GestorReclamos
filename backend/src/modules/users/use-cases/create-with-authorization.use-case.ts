import { Injectable, ForbiddenException } from '@nestjs/common';
import { CreateUserDto } from '../dto/create-user.dto';
import { UserRole } from '../entities/user.entity';
import { CreateUserUseCase } from './create-user.use-case';

@Injectable()
export class CreateUserWithAuthorizationUseCase {
  constructor(private readonly createUserUseCase: CreateUserUseCase) {}

  async execute(dto: CreateUserDto, currentUser: any) {
    if (currentUser?.role === UserRole.SUPERVISOR) {
      if (dto.role !== UserRole.AGENT) {
        throw new ForbiddenException('Los supervisores solo pueden crear Agentes');
      }
      const areaId = currentUser.area?._id || currentUser.area;
      dto.area = areaId;
    }
    return this.createUserUseCase.execute(dto);
  }
}
