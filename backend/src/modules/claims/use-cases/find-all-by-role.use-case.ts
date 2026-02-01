import { Injectable } from '@nestjs/common';
import { ClaimsRepository } from '../repositories/claims.repository';
import { AreasRepository } from '../../areas/repositories/areas.repository';
import { buildClaimsFindParams } from '../claims.filters';
import { maskInternalArea } from '../claims.helpers';
import { UserRole } from '../../users/entities/user.entity';

@Injectable()
export class FindAllByRoleUseCase {
  constructor(
    private readonly claimsRepository: ClaimsRepository,
    private readonly areasRepository: AreasRepository,
  ) {}

  async execute(query: any = {}, user: any) {
    const q: any = { ...query };
    if (user.role === UserRole.CLIENT) {
      q.clientId = user.userId;
      q.maskInternalAreas = true;
    }
    if (user.role === UserRole.AGENT) {
      const areaId = user.area?._id || user.area;
      q.areaId = areaId ? areaId.toString() : '000000000000000000000000';
    } else if (user.role === UserRole.SUPERVISOR) {
      const areaId = user.area?._id || user.area;
      q.areaIdOrNull = areaId ? areaId.toString() : 'null';
    }
    const subAreasForAreaId =
      q.areaId ? (await this.areasRepository.findSubAreas(q.areaId)).map((a) => a._id) : [];
    const subAreasForAreaIdOrNull =
      q.areaIdOrNull && q.areaIdOrNull !== 'null'
        ? (await this.areasRepository.findSubAreas(q.areaIdOrNull)).map((a) => a._id)
        : [];
    const { filter, sort } = buildClaimsFindParams(q, subAreasForAreaId, subAreasForAreaIdOrNull);
    const claims = await this.claimsRepository.findAll(filter, sort);
    if (q.maskInternalAreas) {
      return claims.map((claim) => maskInternalArea(claim));
    }
    return claims;
  }
}
