// Importaciones
import { Injectable, ConflictException, NotFoundException } from '@nestjs/common';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { UsersRepository } from './repositories/users.repository';
import * as bcrypt from 'bcrypt';

// Servicio de gestión de usuarios
@Injectable()
export class UsersService {
  constructor(private readonly usersRepository: UsersRepository) {}

  // Crea usuario
  async create(createUserDto: CreateUserDto) {
    // Encriptar contraseña
    const hashedPassword = await bcrypt.hash(createUserDto.password, 10);
    const userToCreate = {
      ...createUserDto,
      password: hashedPassword,
    };

    try {
      // Verificar si el usuario existe
      const existingUser = await this.usersRepository.findOneWithDeleted({ email: createUserDto.email });

      if (existingUser.deletedAt) {
        // Restaurar usuario eliminado
        await this.usersRepository.restore(existingUser._id.toString());
        return this.usersRepository.update(existingUser._id.toString(), userToCreate);
      } else {
        throw new ConflictException('El correo electrónico ya está en uso');
      }
    } catch (error) {
      // Crear usuario
      if (error instanceof NotFoundException) {
        return this.usersRepository.create(userToCreate as any);
      }
      throw error;
    }
  }

  // Buscar por email
  async findByEmail(email: string) {
    return this.usersRepository.findOneOptional({ email });
  }

  // Obtener usuarios
  async findAll(query: any = {}) {
    const filter: any = {};
    
    // Buscar por nombre o email
    if (query.search) {
        filter.$or = [
            { name: { $regex: query.search, $options: 'i' } },
            { email: { $regex: query.search, $options: 'i' } }
        ];
    }

    // Filtrar por rol
    if (query.role) {
        filter.role = query.role;
    }

    // Filtrar por área
    if (query.area) {
        filter.area = query.area;
    }

    return this.usersRepository.findAll(filter);
  }

  // Buscar por ID
  async findOne(id: string) {
    return this.usersRepository.findById(id);
  }

  // Actualizar usuario
  async update(id: string, updateUserDto: UpdateUserDto) {
    return this.usersRepository.update(id, updateUserDto);
  }

  // Eliminar usuario (soft delete)
  async remove(id: string) {
    return this.usersRepository.softDelete(id);
  }
}
