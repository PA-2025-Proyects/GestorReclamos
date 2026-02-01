import { Injectable } from '@nestjs/common';
import { UserRole } from '../entities/user.entity';
import { buildUsersFilter } from '../users.filters';
import { UsersRepository } from '../repositories/users.repository';

@Injectable()
export class FindAllUsersByRoleUseCase {
  constructor(private readonly usersRepository: UsersRepository) {}

  async execute(query: any = {}, currentUser: any) {
    const q: any = { ...query };
    if (currentUser?.role === UserRole.SUPERVISOR) {
      const areaId = currentUser.area?._id || currentUser.area;
      if (areaId) {
        q.area = areaId.toString();
      }
      q.role = UserRole.AGENT;
    }
    const filter = buildUsersFilter(q);
    return this.usersRepository.findAll(filter);
  }
}
