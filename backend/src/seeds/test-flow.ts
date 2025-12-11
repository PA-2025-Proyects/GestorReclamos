import { NestFactory } from '@nestjs/core';
import { AppModule } from '../app.module';
import { UsersService } from '../modules/users/users.service';
import { ProjectsService } from '../modules/projects/projects.service';
import { ClaimsService } from '../modules/claims/claims.service';
import { AreasService } from '../modules/areas/areas.service';
import { AuthService } from '../modules/auth/auth.service';
import { UserRole } from '../modules/users/entities/user.entity';
import { ProjectType } from '../modules/projects/entities/project.entity';
import { ClaimType, ClaimPriority, ClaimCriticality } from '../modules/claims/entities/claim.entity';

async function bootstrap() {
  const app = await NestFactory.createApplicationContext(AppModule);
  const usersService = app.get(UsersService);
  const projectsService = app.get(ProjectsService);
  const claimsService = app.get(ClaimsService);
  const areasService = app.get(AreasService);
  const authService = app.get(AuthService);

  const email = 'cliente@test.com';
  const password = 'password123';

  console.log('Iniciando prueba de flujo E2E (Cliente User)...');

  try {
      // 1. Login/Get User
      const user = await usersService.findByEmail(email);
      if (!user) {
          throw new Error('Usuario de prueba no encontrado. Ejecuta npm run seed:client primero.');
      }
      console.log(`Usuario encontrado: ${user.name} (${user._id})`);

      // Verify Role
      if (user.role !== UserRole.CLIENT) {
           throw new Error('El usuario no tiene rol de CLIENTE');
      }

      // Simulate Request Context (normally done by Controller/Guards)
      // We will call services directly but we need to pass the IDs manually as the controller would do.
      
      // 2. Create Project
      console.log('Creando proyecto...');
      const projectDto = {
          name: 'Proyecto de Prueba E2E',
          type: ProjectType.SOFTWARE_DEV,
          description: 'Proyecto creado automáticamente por script de prueba',
          clientId: user._id.toString() // Controller does this automatically
      };
      
      const project = await projectsService.create(projectDto);
      console.log(`Proyecto creado: ${project.name} (${project._id})`);
      console.log(`Client ID en Proyecto: ${project.client}`);

      // Verify Project Client Link
      if (project.client.toString() !== user._id.toString()) {
          throw new Error('El proyecto no se vinculó correctamente al usuario cliente');
      }

      // 3. Create Claim
      console.log('Creando reclamo...');
      
      const areas = await areasService.findAll();
      if (areas.length === 0) {
        throw new Error('No hay áreas creadas. Ejecuta npm run seed:admin primero (o crea un área manualmente).');
      }
      const area = areas[0];

      const claimDto = {
          title: 'Reclamo de Prueba E2E',
          description: 'Reclamo creado automáticamente por script de prueba',
          type: ClaimType.TECHNICAL_SUPPORT,
          priority: ClaimPriority.HIGH,
          criticality: ClaimCriticality.MEDIUM,
          projectId: project._id.toString(),
          clientId: user._id.toString(), // Controller does this automatically
          areaId: area._id.toString()
      };

      const claim = await claimsService.create(claimDto);
      console.log(`Reclamo creado: ${claim.title} (${claim._id})`);
      console.log(`Client ID en Reclamo: ${claim.client}`);

      // Verify Claim Client Link
      if (claim.client.toString() !== user._id.toString()) {
          throw new Error('El reclamo no se vinculó correctamente al usuario cliente');
      }

      console.log('=========================================');
      console.log('PRUEBA E2E COMPLETADA CON ÉXITO');
      console.log('=========================================');

  } catch (error) {
      console.error('Error durante la prueba:', error);
  }

  await app.close();
}

bootstrap();