import { Injectable, ConflictException, NotFoundException } from '@nestjs/common';
import { UsersRepository } from '../repositories/users.repository';
import { CreateUserDto } from '../dto/create-user.dto';
import * as bcrypt from 'bcrypt';

@Injectable()
export class CreateUserUseCase {
  constructor(private readonly usersRepository: UsersRepository) {}

  async execute(createUserDto: CreateUserDto) {
    const hashedPassword = await bcrypt.hash(createUserDto.password, 10);
    const userToCreate = {
      ...createUserDto,
      password: hashedPassword,
    };

    try {
      const existingUser = await this.usersRepository.findOneWithDeleted({
        email: createUserDto.email,
      });

      if ((existingUser as any).deletedAt) {
        await this.usersRepository.restore(existingUser._id.toString());
        return this.usersRepository.update(
          existingUser._id.toString(),
          userToCreate as any,
        );
      } else {
        throw new ConflictException('El correo electrónico ya está en uso');
      }
    } catch (error) {
      if (error instanceof NotFoundException) {
        return this.usersRepository.create(userToCreate as any);
      }
      throw error;
    }
  }
}
