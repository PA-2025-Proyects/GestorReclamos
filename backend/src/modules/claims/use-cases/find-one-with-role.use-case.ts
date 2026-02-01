import { Injectable } from '@nestjs/common';
import { ClaimsRepository } from '../repositories/claims.repository';
import { UserRole } from '../../users/entities/user.entity';
import { maskInternalArea } from '../claims.helpers';

@Injectable()
export class FindOneWithRoleUseCase {
  constructor(private readonly claimsRepository: ClaimsRepository) {}

  async execute(id: string, user: any) {
    const claim = await this.claimsRepository.findById(id);
    if (!user || user.role === UserRole.CLIENT) {
      return maskInternalArea(claim);
    }
    return claim;
  }
}
