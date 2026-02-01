export function buildLoginPayload(user: any) {
  return {
    email: user.email,
    sub: user._id,
    _id: user._id,
    role: user.role,
    name: user.name,
    client: user._id,
    area: user.area,
  };
}
