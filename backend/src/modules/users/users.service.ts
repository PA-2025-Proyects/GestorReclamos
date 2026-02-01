// Importaciones
import { Injectable } from '@nestjs/common';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { UsersRepository } from './repositories/users.repository';
import { CreateUserUseCase } from './use-cases/create-user.use-case';
import { UpdateUserUseCase } from './use-cases/update-user.use-case';
import { RemoveUserUseCase } from './use-cases/remove-user.use-case';
import { buildUsersFilter } from './users.filters';
import { CreateUserWithAuthorizationUseCase } from './use-cases/create-with-authorization.use-case';
import { UpdateUserWithAuthorizationUseCase } from './use-cases/update-with-authorization.use-case';
import { RemoveUserWithAuthorizationUseCase } from './use-cases/remove-with-authorization.use-case';
import { FindAllUsersByRoleUseCase } from './use-cases/find-all-by-role.use-case';

// Servicio de gestión de usuarios
@Injectable()
export class UsersService {
  constructor(
    private readonly usersRepository: UsersRepository,
    private readonly createUserUseCase: CreateUserUseCase,
    private readonly updateUserUseCase: UpdateUserUseCase,
    private readonly removeUserUseCase: RemoveUserUseCase,
    private readonly createWithAuthorizationUseCase: CreateUserWithAuthorizationUseCase,
    private readonly updateWithAuthorizationUseCase: UpdateUserWithAuthorizationUseCase,
    private readonly removeWithAuthorizationUseCase: RemoveUserWithAuthorizationUseCase,
    private readonly findAllByRoleUseCase: FindAllUsersByRoleUseCase,
  ) {}

  // Crea usuario
  async create(createUserDto: CreateUserDto) {
    return this.createUserUseCase.execute(createUserDto);
  }

  // Crea usuario con reglas según rol del usuario actual
  async createWithAuthorization(createUserDto: CreateUserDto, currentUser: any) {
    return this.createWithAuthorizationUseCase.execute(createUserDto, currentUser);
  }

  // Buscar por email
  async findByEmail(email: string) {
    return this.usersRepository.findOneOptional({ email });
  }

  // Obtener usuarios
  async findAll(query: any = {}) {
    const filter = buildUsersFilter(query);
    return this.usersRepository.findAll(filter);
  }

  // Obtener usuarios según rol del usuario actual
  async findAllByRole(query: any = {}, currentUser: any) {
    return this.findAllByRoleUseCase.execute(query, currentUser);
  }

  // Buscar por ID
  async findOne(id: string) {
    return this.usersRepository.findById(id);
  }

  // Actualizar usuario
  async update(id: string, updateUserDto: UpdateUserDto) {
    return this.updateUserUseCase.execute(id, updateUserDto);
  }

  // Actualizar usuario con reglas de autorización
  async updateWithAuthorization(id: string, updateUserDto: UpdateUserDto, currentUser: any) {
    return this.updateWithAuthorizationUseCase.execute(id, updateUserDto, currentUser);
  }

  // Eliminar usuario (soft delete)
  async remove(id: string) {
    return this.removeUserUseCase.execute(id);
  }

  // Eliminar usuario con reglas de autorización
  async removeWithAuthorization(id: string, currentUser: any) {
    return this.removeWithAuthorizationUseCase.execute(id, currentUser);
  }
}
