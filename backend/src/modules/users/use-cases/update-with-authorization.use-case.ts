import { Injectable, ForbiddenException } from '@nestjs/common';
import { UsersRepository } from '../repositories/users.repository';
import { UpdateUserDto } from '../dto/update-user.dto';
import { UserRole } from '../entities/user.entity';
import { UpdateUserUseCase } from './update-user.use-case';

@Injectable()
export class UpdateUserWithAuthorizationUseCase {
  constructor(
    private readonly usersRepository: UsersRepository,
    private readonly updateUserUseCase: UpdateUserUseCase,
  ) {}

  async execute(id: string, dto: UpdateUserDto, currentUser: any) {
    if (currentUser?.role === UserRole.SUPERVISOR) {
      const targetUser = await this.usersRepository.findById(id);
      const areaId = currentUser.area?._id || currentUser.area;
      const targetAreaId = (targetUser.area as any)?._id
        ? (targetUser.area as any)._id.toString()
        : (targetUser.area as any)?.toString();
      const myAreaId = areaId ? areaId.toString() : '';

      if (targetUser.role !== UserRole.AGENT) {
        throw new ForbiddenException('Los supervisores solo pueden actualizar Agentes');
      }
      if (targetAreaId !== myAreaId) {
        throw new ForbiddenException('Solo puedes actualizar agentes de tu área');
      }
      if (dto.role && dto.role !== UserRole.AGENT) {
        throw new ForbiddenException('No puedes cambiar el rol');
      }
      if (dto.area && dto.area !== myAreaId) {
        throw new ForbiddenException('No puedes cambiar el área');
      }
    }
    return this.updateUserUseCase.execute(id, dto);
  }
}
