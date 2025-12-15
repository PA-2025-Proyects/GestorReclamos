
import { NestFactory } from '@nestjs/core';
import { AppModule } from '../app.module';
import { UsersService } from '../modules/users/users.service';
import { AreasService } from '../modules/areas/areas.service';
import { UserRole } from '../modules/users/entities/user.entity';

async function bootstrap() {
  const app = await NestFactory.createApplicationContext(AppModule);
  const usersService = app.get(UsersService);
  const areasService = app.get(AreasService);

  const email = 'agent@company.com';
  const password = 'agent123password';

  console.log('Creando usuario agente...');

  try {
      // 1. Intentar encontrar o crear un área de Soporte Técnico
      let techArea;
      const areas = await areasService.findAll();
      techArea = areas.find(a => a.name === 'Soporte Técnico' || a.name === 'Technical Support');

      if (!techArea) {
          console.log('Creando área predeterminada "Soporte Técnico"...');
          techArea = await areasService.create({
              name: 'Soporte Técnico',
              code: 'SUP-TEC',
              description: 'Área de soporte técnico general',
              isInternal: false // Pública para que los clientes puedan verla
          } as any);
      }

      // 2. Crear Agente
      let existingUser;
      try {
        existingUser = await usersService.findByEmail(email);
      } catch (error) {
          existingUser = null;
      }

      if (!existingUser) {
        await usersService.create({
          name: 'Agente de Soporte',
          email: email,
          password: password,
          role: UserRole.AGENT,
          phone: '123456789',
          area: techArea._id.toString()
        } as any);
        console.log('Usuario agente creado exitosamente.');
        console.log(`Asignado al área: ${techArea.name}`);
      } else {
        console.log('El usuario agente ya existe.');
        // Actualizar el área si falta
        if (!existingUser.area) {
             await usersService.update(existingUser._id.toString(), { area: techArea._id.toString() } as any);
             console.log('Usuario actualizado con el área.');
        }
      }

      console.log('------------------------------------------------');
      console.log('CREDENCIALES:');
      console.log(`Correo: ${email}`);
      console.log(`Contraseña: ${password}`);
      console.log('------------------------------------------------');

  } catch (error) {
      console.error('Error al crear el agente:', error);
  }

  await app.close();
}

bootstrap();
