export function buildUsersFilter(query: any = {}): any {
  const filter: any = {};

  if (query.search) {
    filter.$or = [
      { name: { $regex: query.search, $options: 'i' } },
      { email: { $regex: query.search, $options: 'i' } },
    ];
  }

  if (query.role) {
    filter.role = query.role;
  }

  if (query.area) {
    filter.area = query.area;
  }

  return filter;
}
