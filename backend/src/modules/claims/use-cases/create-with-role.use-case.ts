import { Injectable } from '@nestjs/common';
import { CreateClaimDto } from '../dto/create-claim.dto';
import { UserRole } from '../../users/entities/user.entity';
import { CreateClaimUseCase } from './create-claim.use-case';

@Injectable()
export class CreateWithRoleUseCase {
  constructor(private readonly createClaimUseCase: CreateClaimUseCase) {}

  async execute(dto: CreateClaimDto, role: UserRole, userId: string) {
    if (role === UserRole.CLIENT) {
      (dto as any).clientId = userId;
    }
    return this.createClaimUseCase.execute(dto);
  }
}
