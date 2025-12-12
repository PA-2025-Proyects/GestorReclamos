import { Injectable, UnauthorizedException, BadRequestException } from '@nestjs/common';
import { UsersService } from '../users/users.service';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { RegisterDto } from './dto/register.dto';
import { UserRole } from '../users/entities/user.entity';

@Injectable()
export class AuthService {
  constructor(
    private usersService: UsersService,
    private jwtService: JwtService,
  ) {}

  async register(registerDto: RegisterDto) {
    const existingUser = await this.usersService.findByEmail(registerDto.email);
    if (existingUser) {
        throw new BadRequestException('Email already in use');
    }

    const newUser = await this.usersService.create({
        ...registerDto,
        role: UserRole.CLIENT,
        area: undefined // Ensure no area is assigned
    });

    return this.login(newUser);
  }

  async validateUser(email: string, pass: string): Promise<any> {
    const user = await this.usersService.findByEmail(email);
    if (user && (await bcrypt.compare(pass, user.password))) {
      const { password, ...result } = user.toObject();
      return result;
    }
    return null;
  }

  async login(user: any) {
    const payload = { 
        email: user.email, 
        sub: user._id,
        _id: user._id, // Explicitly include _id for frontend compatibility
        role: user.role, 
        name: user.name,
        client: user._id, // The User IS the Client
        area: user.area // Include area for RBAC
    };
    return {
      access_token: this.jwtService.sign(payload),
    };
  }
}
