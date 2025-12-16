import { NestFactory } from '@nestjs/core';
import { AppModule } from '../app.module';
import { UsersService } from '../modules/users/users.service';
import { UserRole } from '../modules/users/entities/user.entity';

async function bootstrap() {
  const app = await NestFactory.createApplicationContext(AppModule);
  const usersService = app.get(UsersService);
  // ClientsService ya no es necesario
  // const clientsService = app.get(ClientsService);

  const email = 'cliente@test.com';
  const password = 'password123';

  console.log('Iniciando script de creación de usuario cliente de prueba...');

  try {
      // 1. Crear usuario de acceso
      let existingUser;
      try {
        existingUser = await usersService.findByEmail(email);
      } catch (error) {
        if (error.name === 'NotFoundException' || error.status === 404) {
          existingUser = null;
        } else {
          throw error;
        }
      }

      if (!existingUser) {
    console.log('Creando usuario de acceso...');
    await usersService.create({
      name: 'Usuario Cliente Test',
      email: email,
      password: password,
      role: UserRole.CLIENT,
      phone: '123456789'
    } as any);
    console.log('Usuario creado exitosamente.');
  } else {
    console.log('Usuario de acceso ya existe. Actualizando datos...');
    // Ensure phone is set for existing user
    if (!existingUser.phone) {
         await usersService.update(existingUser._id.toString(), {
             phone: '123456789'
         } as any);
         console.log('Teléfono actualizado.');
    }
  }

      console.log('=========================================');
      console.log('CUENTA DE PRUEBA CREADA/VERIFICADA:');
      console.log(`Correo: ${email}`);
      console.log(`Contraseña: ${password}`);
      console.log('=========================================');

  } catch (error) {
      console.error('Error durante la creación:', error);
  }

  await app.close();
}

bootstrap();
