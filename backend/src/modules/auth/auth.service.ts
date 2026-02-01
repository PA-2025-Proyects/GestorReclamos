// Importaciones
import { Injectable, BadRequestException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { RegisterDto } from './dto/register.dto';
import { UserRole } from '../users/entities/user.entity';
import { UsersRepository } from '../users/repositories/users.repository';
import { buildLoginPayload } from './auth.helpers';
import { LoginUseCase } from './use-cases/login.use-case';

// Servicio de autenticación y autorización
@Injectable()
export class AuthService {
  constructor(
    private usersRepository: UsersRepository,
    private jwtService: JwtService,
    private readonly loginUseCase: LoginUseCase,
  ) {}

  // Registrar nuevo usuario
  async register(registerDto: RegisterDto) {
    const existingUser = await this.usersRepository.findOneOptional({
      email: registerDto.email,
    });
    if (existingUser) {
      throw new BadRequestException('Email already in use');
    }

    const newUser = await this.usersRepository.createClient({
      ...registerDto,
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

  async loginWithCredentials(email: string, pass: string) {
    return this.loginUseCase.execute(email, pass);
  }
}
