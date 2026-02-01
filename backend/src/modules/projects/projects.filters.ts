export function buildProjectsFilter(query: any = {}): any {
  const filter: any = {};

  if (query.search) {
    filter.$or = [
      { name: { $regex: query.search, $options: 'i' } },
      { description: { $regex: query.search, $options: 'i' } },
    ];
  }

  if (query.type) {
    filter.type = query.type;
  }

  if (query.clientId) {
    filter.client = query.clientId;
  }

  return filter;
}
