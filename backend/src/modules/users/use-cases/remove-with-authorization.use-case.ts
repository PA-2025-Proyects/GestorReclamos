import { Injectable, ForbiddenException } from '@nestjs/common';
import { UsersRepository } from '../repositories/users.repository';
import { UserRole } from '../entities/user.entity';
import { RemoveUserUseCase } from './remove-user.use-case';

@Injectable()
export class RemoveUserWithAuthorizationUseCase {
  constructor(
    private readonly usersRepository: UsersRepository,
    private readonly removeUserUseCase: RemoveUserUseCase,
  ) {}

  async execute(id: string, currentUser: any) {
    if (currentUser?.role === UserRole.SUPERVISOR) {
      const targetUser = await this.usersRepository.findById(id);
      const areaId = currentUser.area?._id || currentUser.area;
      const targetAreaId = (targetUser.area as any)?._id
        ? (targetUser.area as any)._id.toString()
        : (targetUser.area as any)?.toString();
      const myAreaId = areaId ? areaId.toString() : '';

      if (targetUser.role !== UserRole.AGENT) {
        throw new ForbiddenException('Los supervisores solo pueden eliminar Agentes');
      }
      if (targetAreaId !== myAreaId) {
        throw new ForbiddenException('Solo puedes eliminar agentes de tu área');
      }
    }
    return this.removeUserUseCase.execute(id);
  }
}
