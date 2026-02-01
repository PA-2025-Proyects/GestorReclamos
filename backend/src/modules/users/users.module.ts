import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { UsersService } from './users.service';
import { UsersController } from './users.controller';
import { User, UserSchema } from './entities/user.entity';
import { UsersRepository } from './repositories/users.repository';
import { CreateUserUseCase } from './use-cases/create-user.use-case';
import { UpdateUserUseCase } from './use-cases/update-user.use-case';
import { RemoveUserUseCase } from './use-cases/remove-user.use-case';
import { CreateUserWithAuthorizationUseCase } from './use-cases/create-with-authorization.use-case';
import { UpdateUserWithAuthorizationUseCase } from './use-cases/update-with-authorization.use-case';
import { RemoveUserWithAuthorizationUseCase } from './use-cases/remove-with-authorization.use-case';
import { FindAllUsersByRoleUseCase } from './use-cases/find-all-by-role.use-case';

@Module({
  imports: [
    MongooseModule.forFeature([{ name: User.name, schema: UserSchema }]),
  ],
  controllers: [UsersController],
  providers: [
    UsersService,
    UsersRepository,
    CreateUserUseCase,
    UpdateUserUseCase,
    RemoveUserUseCase,
    CreateUserWithAuthorizationUseCase,
    UpdateUserWithAuthorizationUseCase,
    RemoveUserWithAuthorizationUseCase,
    FindAllUsersByRoleUseCase,
  ],
  exports: [UsersService, UsersRepository],
})
export class UsersModule {}
