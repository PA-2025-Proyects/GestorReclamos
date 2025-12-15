// Importaciones
import { Injectable, UnauthorizedException, BadRequestException } from '@nestjs/common';
import { UsersService } from '../users/users.service';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { RegisterDto } from './dto/register.dto';
import { UserRole } from '../users/entities/user.entity';

// Servicio de autenticación y autorización
@Injectable()
export class AuthService {
  constructor(
    private usersService: UsersService,
    private jwtService: JwtService,
  ) {}

  // Registrar nuevo usuario
  async register(registerDto: RegisterDto) {
    const existingUser = await this.usersService.findByEmail(registerDto.email);
    if (existingUser) {
        throw new BadRequestException('Email already in use');
    }

    const newUser = await this.usersService.create({
        ...registerDto,
        role: UserRole.CLIENT,
        area: undefined // Asegura que no se asigne área
    });

    return this.login(newUser);
  }

  // Validar credenciales
  async validateUser(email: string, pass: string): Promise<any> {
    const user = await this.usersService.findByEmail(email);
    if (user && (await bcrypt.compare(pass, user.password))) {
      const { password, ...result } = user.toObject();
      return result;
    }
    return null;
  }

  // Iniciar sesión
  async login(user: any) {
    const payload = { 
        email: user.email, 
        sub: user._id,
        _id: user._id,
        role: user.role, 
        name: user.name,
        client: user._id,
        area: user.area
    };
    return {
      access_token: this.jwtService.sign(payload),
    };
  }
}
