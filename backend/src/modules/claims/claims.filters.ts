// Helpers de filtros/sort para listar reclamos
import { Types } from 'mongoose';

export function buildClaimsFilter(
  query: any = {},
  subAreasForAreaId: Types.ObjectId[] = [],
  subAreasForAreaIdOrNull: Types.ObjectId[] = [],
): any {
  const filter: any = {};

  if (query.status) filter.status = query.status;
  if (query.priority) filter.priority = query.priority;
  if (query.type) filter.type = query.type;

  if (query.clientId) filter.client = new Types.ObjectId(query.clientId);
  if (query.projectId) filter.project = new Types.ObjectId(query.projectId);
  if (query.assignedTo) filter.assignedTo = new Types.ObjectId(query.assignedTo);

  if (query.areaId) {
    const areaIds = [new Types.ObjectId(query.areaId), ...subAreasForAreaId];
    filter.area = { $in: areaIds };
  }

  if (query.areaIdOrNull) {
    if (query.areaIdOrNull === 'null') {
      filter.area = null;
    } else {
      const areaIds = [new Types.ObjectId(query.areaIdOrNull), ...subAreasForAreaIdOrNull];
      if (!filter.$and) filter.$and = [];
      filter.$and.push({ $or: [{ area: { $in: areaIds } }, { area: null }] });
    }
  }

  if (query.search) {
    filter.$or = [
      { title: { $regex: query.search, $options: 'i' } },
      { description: { $regex: query.search, $options: 'i' } },
    ];
  }

  return filter;
}

export function buildClaimsSort(query: any = {}): any {
  const sort: any = {};
  sort.createdAt = query.sort === 'desc' ? -1 : 1;
  return sort;
}

export function buildClaimsFindParams(
  query: any = {},
  subAreasForAreaId: Types.ObjectId[] = [],
  subAreasForAreaIdOrNull: Types.ObjectId[] = [],
): { filter: any; sort: any } {
  // Devuelve filtro y sort listos para usar en repositorios
  const filter = buildClaimsFilter(query, subAreasForAreaId, subAreasForAreaIdOrNull);
  const sort = buildClaimsSort(query);
  return { filter, sort };
}
