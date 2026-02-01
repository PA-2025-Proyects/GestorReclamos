import { Injectable, UnauthorizedException } from '@nestjs/common';
import { UsersRepository } from '../../users/repositories/users.repository';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { buildLoginPayload } from '../auth.helpers';

@Injectable()
export class LoginUseCase {
  constructor(
    private readonly usersRepository: UsersRepository,
    private readonly jwtService: JwtService,
  ) {}

  async execute(email: string, pass: string) {
    const user = await this.usersRepository.findOneOptional({ email });
    if (!user || !(await bcrypt.compare(pass, (user as any).password))) {
      throw new UnauthorizedException('Invalid credentials');
    }
    const { password, ...result } = (user as any).toObject
      ? (user as any).toObject()
      : user;
    const payload = buildLoginPayload(result);
    return {
      access_token: this.jwtService.sign(payload),
    };
  }
}
