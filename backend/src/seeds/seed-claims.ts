import { NestFactory } from '@nestjs/core';
import { AppModule } from '../app.module';
import { ClaimsService } from '../modules/claims/claims.service';
import { ClaimsRepository } from '../modules/claims/repositories/claims.repository';
import { UsersRepository } from '../modules/users/repositories/users.repository';
import { ProjectsRepository } from '../modules/projects/repositories/projects.repository';
import { AreasRepository } from '../modules/areas/repositories/areas.repository';
import { UserRole } from '../modules/users/entities/user.entity';
import { ClaimPriority, ClaimType, ClaimCriticality, ClaimStatus } from '../modules/claims/entities/claim.entity';

function randomItem<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function randomInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function getRandomDateInMonth(year: number, monthIndex: number): Date {
  const start = new Date(year, monthIndex, 1, 0, 0, 0);
  const end = new Date(year, monthIndex + 1, 0, 23, 59, 59); // last day of month
  const time = randomInt(start.getTime(), end.getTime());
  return new Date(time);
}

async function bootstrap() {
  const app = await NestFactory.createApplicationContext(AppModule);
  const claimsService = app.get(ClaimsService);
  const claimsRepository = app.get(ClaimsRepository);
  const usersRepository = app.get(UsersRepository);
  const projectsRepository = app.get(ProjectsRepository);
  const areasRepository = app.get(AreasRepository);

  console.log('Iniciando seed de reclamos aleatorios (mes actual y anterior)...');

  try {
    const clients = await usersRepository.findAll({ role: UserRole.CLIENT });
    const agents = await usersRepository.findAll({ role: UserRole.AGENT });
    const projects = await projectsRepository.findAll();
    const areasPublic = await areasRepository.findPublicAreas();
    const areasAll = areasPublic.length > 0 ? areasPublic : await areasRepository.findAll({});

    if (!clients.length || !projects.length || !areasAll.length) {
      console.warn('Faltan entidades base para crear reclamos: clientes/proyectos/áreas.');
      console.warn(`Clientes: ${clients.length}, Proyectos: ${projects.length}, Áreas: ${areasAll.length}`);
      await app.close();
      return;
    }

    const now = new Date();
    const currentMonthIndex = now.getMonth();
    const currentYear = now.getFullYear();
    const previousMonthIndex = currentMonthIndex === 0 ? 11 : currentMonthIndex - 1;
    const previousMonthYear = currentMonthIndex === 0 ? currentYear - 1 : currentYear;

    const totalPerMonth = 20;
    const titles = [
      'Error en inicio de sesión',
      'Falla intermitente en carga de datos',
      'Retraso en facturación',
      'Problema con notificaciones',
      'Solicitud de mejora en reporte',
      'Incidencia en módulo de ventas',
    ];

    for (const [year, monthIndex] of [
      [currentYear, currentMonthIndex],
      [previousMonthYear, previousMonthIndex],
    ] as const) {
      for (let i = 0; i < totalPerMonth; i++) {
        const client = randomItem(clients);
        const clientProjects = await projectsRepository.findByClientId((client as any)._id.toString());
        const project = clientProjects.length ? randomItem(clientProjects) : randomItem(projects);
        const area = randomItem(areasAll);

        const dto = {
          title: `${randomItem(titles)} #${randomInt(1000, 9999)}`,
          description: 'Generado por seed para verificación de gráficos.',
          type: randomItem([
            ClaimType.TECHNICAL_SUPPORT,
            ClaimType.BILLING,
            ClaimType.SALES,
            ClaimType.OTHER,
          ]),
          priority: randomItem([
            ClaimPriority.LOW,
            ClaimPriority.MEDIUM,
            ClaimPriority.HIGH,
            ClaimPriority.CRITICAL,
          ]),
          criticality: randomItem([
            ClaimCriticality.LOW,
            ClaimCriticality.MEDIUM,
            ClaimCriticality.HIGH,
            ClaimCriticality.SEVERE,
          ]),
          clientId: (client as any)._id.toString(),
          projectId: (project as any)._id.toString(),
          areaId: (area as any)._id.toString(),
        };

        const created = await claimsService.create(dto as any);

        const createdAt = getRandomDateInMonth(year, monthIndex);
        await claimsRepository.update((created as any)._id.toString(), {
          createdAt,
          updatedAt: createdAt,
        } as any);

        // Opcional: asignar a agente y resolver algunos reclamos para variedad en gráficos
        const roll = Math.random();
        if (agents.length && roll < 0.6) {
          const agent = randomItem(agents);
          await claimsService.update((created as any)._id.toString(), {
            assignedTo: (agent as any)._id.toString(),
          } as any);
        }
        if (agents.length && roll < 0.25) {
          const resolver = randomItem(agents);
          await claimsService.update((created as any)._id.toString(), {
            status: ClaimStatus.RESOLVED,
            userId: (resolver as any)._id.toString(),
            resolutionSummary: 'Resuelto automáticamente por seed',
          } as any);
          // Ajustar la fecha de resolución al mismo mes
          const resolvedAt = getRandomDateInMonth(year, monthIndex);
          await claimsRepository.update((created as any)._id.toString(), {
            resolvedAt,
          } as any);
        }
      }
    }

    console.log('Seed de reclamos completada.');
  } catch (error) {
    console.error('Error en seed de reclamos:', error);
  }

  await app.close();
}

bootstrap();
