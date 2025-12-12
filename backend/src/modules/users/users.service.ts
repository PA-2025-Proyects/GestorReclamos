import { Injectable, ConflictException, NotFoundException } from '@nestjs/common';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { UsersRepository } from './repositories/users.repository';
import * as bcrypt from 'bcrypt';

@Injectable()
export class UsersService {
  constructor(private readonly usersRepository: UsersRepository) {}

  async create(createUserDto: CreateUserDto) {
    const hashedPassword = await bcrypt.hash(createUserDto.password, 10);
    const userToCreate = {
      ...createUserDto,
      password: hashedPassword,
    };

    try {
      const existingUser = await this.usersRepository.findOneWithDeleted({ email: createUserDto.email });

      if (existingUser.deletedAt) {
        await this.usersRepository.restore(existingUser._id.toString());
        return this.usersRepository.update(existingUser._id.toString(), userToCreate);
      } else {
        throw new ConflictException('User with this email already exists');
      }
    } catch (error) {
      if (error instanceof NotFoundException) {
        return this.usersRepository.create(userToCreate as any);
      }
      throw error;
    }
  }

  async findByEmail(email: string) {
    return this.usersRepository.findOneOptional({ email });
  }

  async findAll(query: any = {}) {
    const filter: any = {};
    
    if (query.search) {
        filter.$or = [
            { name: { $regex: query.search, $options: 'i' } },
            { email: { $regex: query.search, $options: 'i' } }
        ];
    }

    if (query.role) {
        filter.role = query.role;
    }

    if (query.area) {
        filter.area = query.area;
    }

    return this.usersRepository.findAll(filter);
  }

  async findOne(id: string) {
    return this.usersRepository.findById(id);
  }

  async update(id: string, updateUserDto: UpdateUserDto) {
    return this.usersRepository.update(id, updateUserDto);
  }

  async remove(id: string) {
    return this.usersRepository.softDelete(id);
  }
}
