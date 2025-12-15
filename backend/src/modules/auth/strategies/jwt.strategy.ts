// Importaciones
import { ExtractJwt, Strategy } from 'passport-jwt';
import { PassportStrategy } from '@nestjs/passport';
import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

// Estrategia para autenticación con JWT
@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(configService: ConfigService) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: configService.get<string>('JWT_SECRET') || 'secretKey',
    });
  }

  // Validar y devolver los datos del usuario desde el token JWT
  async validate(payload: any) {
    return { 
        userId: payload.sub,
        _id: payload.sub,
        email: payload.email, 
        role: payload.role,
        name: payload.name,
        client: payload.client,
        area: payload.area
    };
  }
}
