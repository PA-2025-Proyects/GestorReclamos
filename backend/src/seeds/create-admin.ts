
import { NestFactory } from '@nestjs/core';
import { AppModule } from '../app.module';
import { UsersService } from '../modules/users/users.service';
import { UserRole } from '../modules/users/entities/user.entity';

async function bootstrap() {
  const app = await NestFactory.createApplicationContext(AppModule);
  const usersService = app.get(UsersService);

  const email = 'admin@company.com';
  const password = 'admin123password';

  console.log('Creando usuario administrador...');

  try {
      let existingUser;
      try {
        existingUser = await usersService.findByEmail(email);
      } catch (error) {
          existingUser = null;
      }

      if (!existingUser) {
        await usersService.create({
          name: 'Admin User',
          email: email,
          password: password,
          role: UserRole.ADMIN,
          phone: '987654321'
        } as any);
        console.log('Usuario administrador creado exitosamente.');
      } else {
        console.log('El usuario administrador ya existe.');
         // Actualizar el rol por si acaso
        if (existingUser.role !== UserRole.ADMIN) {
             await usersService.update(existingUser._id.toString(), { role: UserRole.ADMIN } as any);
             console.log('Rol de usuario actualizado a ADMINISTRADOR.');
        }
      }

  } catch (error) {
      console.error('Error al crear el administrador:', error);
  }

  await app.close();
}

bootstrap();
