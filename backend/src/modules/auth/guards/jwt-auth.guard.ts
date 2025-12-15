// Importaciones
import { Injectable } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';

// Guard para autenticación con JWT
@Injectable()
export class JwtAuthGuard extends AuthGuard('jwt') {}
