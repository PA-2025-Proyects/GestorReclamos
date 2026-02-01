// Importaciones
import { Injectable, BadRequestException, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { RegisterDto } from './dto/register.dto';
import { UserRole } from '../users/entities/user.entity';
import { UsersRepository } from '../users/repositories/users.repository';
import { buildLoginPayload } from './auth.helpers';

// Servicio de autenticación y autorización
@Injectable()
export class AuthService {
  constructor(
    private usersRepository: UsersRepository,
    private jwtService: JwtService,
  ) {}

  // Registrar nuevo usuario
  async register(registerDto: RegisterDto) {
    const existingUser = await this.usersRepository.findOneOptional({
      email: registerDto.email,
    });
    if (existingUser) {
      throw new BadRequestException('Email already in use');
    }

    const hashedPassword = await bcrypt.hash(registerDto.password, 10);
    const newUser = await this.usersRepository.create({
      ...registerDto,
      password: hashedPassword,
      role: UserRole.CLIENT,
      area: undefined,
    } as any);

    return this.login(newUser);
  }

  // Validar credenciales
  async validateUser(email: string, pass: string): Promise<any> {
    const user = await this.usersRepository.findOneOptional({ email });
    if (user && (await bcrypt.compare(pass, (user as any).password))) {
      const { password, ...result } = (user as any).toObject();
      return result;
    }
    return null;
  }

  // Iniciar sesión
  async login(user: any) {
    const payload = buildLoginPayload(user);
    return {
      access_token: this.jwtService.sign(payload),
    };
  }

  // Iniciar sesión con credenciales
  async loginWithCredentials(email: string, password: string) {
    const user = await this.validateUser(email, password);
    if (!user) {
      throw new UnauthorizedException('Invalid credentials');
    }
    return this.login(user);
  }
}
