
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

  console.log('Creating Agent User...');

  try {
      // 1. Try to find or create a Technical Support area
      let techArea;
      const areas = await areasService.findAll();
      techArea = areas.find(a => a.name === 'Soporte Técnico' || a.name === 'Technical Support');

      if (!techArea) {
          console.log('Creating default "Soporte Técnico" area...');
          techArea = await areasService.create({
              name: 'Soporte Técnico',
              code: 'SUP-TEC',
              description: 'Área de soporte técnico general',
              isInternal: false // Public so clients can see it
          } as any);
      }

      // 2. Create Agent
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
        console.log('Agent user created successfully.');
        console.log(`Assigned to area: ${techArea.name}`);
      } else {
        console.log('Agent user already exists.');
        // Update area if missing
        if (!existingUser.area) {
             await usersService.update(existingUser._id.toString(), { area: techArea._id.toString() } as any);
             console.log('User updated with area.');
        }
      }

      console.log('------------------------------------------------');
      console.log('CREDENTIALS:');
      console.log(`Email: ${email}`);
      console.log(`Password: ${password}`);
      console.log('------------------------------------------------');

  } catch (error) {
      console.error('Error creating agent:', error);
  }

  await app.close();
}

bootstrap();
