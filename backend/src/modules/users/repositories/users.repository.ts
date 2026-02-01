// Importaciones
import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectConnection, InjectModel } from '@nestjs/mongoose';
import { Connection, Model } from 'mongoose';
import { BaseRepository } from '../../../common/repositories/base.repository';
import { User } from '../entities/user.entity';
import * as bcrypt from 'bcrypt';
import { CreateUserDto } from '../dto/create-user.dto';

// Repositorio para operaciones de usuarios
@Injectable()
export class UsersRepository extends BaseRepository<User> {
  constructor(
    @InjectModel(User.name) private readonly userModel: Model<User>,
    @InjectConnection() private readonly dbConnection: Connection,
  ) {
    super(userModel, dbConnection);
  }

  // Obtener todos los usuarios con filtro
  async findAll(filter: any = {}): Promise<User[]> {
    // Filtrar usuarios activos y poblar área
    return this.userModel
      .find({ ...filter, deletedAt: null })
      .populate('area')
      .exec();
  }

  // Buscar usuario por ID
  async findById(id: string): Promise<User> {
    const entity = await this.userModel
      .findOne({ _id: id, deletedAt: null })
      .populate('area')
      .exec();

    if (!entity) {
      throw new NotFoundException('Usuario no encontrado');
    }

    return entity;
  }

  async createClient(createUserDto: CreateUserDto): Promise<User> {
    const hashedPassword = await bcrypt.hash(createUserDto.password, 10);
    const userToCreate = { ...createUserDto, password: hashedPassword } as any;
    try {
      const existingUser = await this.findOneWithDeleted({
        email: createUserDto.email,
      });
      if ((existingUser as any).deletedAt) {
        await this.restore(existingUser._id.toString());
        return this.update(existingUser._id.toString(), userToCreate);
      }
      throw new ConflictException('El correo electrónico ya está en uso');
    } catch (error) {
      if (error instanceof NotFoundException) {
        return this.create(userToCreate);
      }
      throw error;
    }
  }
}
