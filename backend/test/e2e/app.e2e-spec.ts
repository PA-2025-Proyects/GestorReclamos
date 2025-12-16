import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { AppModule } from '../../src/app.module';
import { Connection } from 'mongoose';
import { getConnectionToken } from '@nestjs/mongoose';
import { UsersService } from '../../src/modules/users/users.service';
import { UserRole } from '../../src/modules/users/entities/user.entity';
import { ProjectType } from '../../src/modules/projects/entities/project.entity';
import { ClaimType, ClaimPriority, ClaimCriticality } from '../../src/modules/claims/entities/claim.entity';

// Configurar variable de entorno para usar BD de test
process.env.MONGO_URI = 'mongodb://localhost:27017/gestor-reclamos-test';

describe('Flujo Completo E2E (AppController)', () => {
  let app: INestApplication;
  let connection: Connection;
  let usersService: UsersService;

  let adminToken: string;
  let clientToken: string;
  let agentToken: string;

  let areaId: string;
  let clientId: string;
  let agentId: string;
  let projectId: string;
  let claimId: string;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    await app.init();

    connection = app.get(getConnectionToken());
    usersService = app.get<UsersService>(UsersService);

    // Limpiar base de datos
    await connection.dropDatabase();
  });

  afterAll(async () => {
    await connection.dropDatabase();
    await app.close();
  });

  it('1. Crear usuario Admin (Seed)', async () => {
    const adminUser = await usersService.create({
      name: 'Admin Test',
      email: 'admin@test.com',
      password: 'password123',
      role: UserRole.ADMIN,
    });
    expect(adminUser).toBeDefined();
    expect(adminUser.email).toBe('admin@test.com');
  });

  it('2. Login Admin', async () => {
    const response = await request(app.getHttpServer())
      .post('/auth/login')
      .send({
        email: 'admin@test.com',
        password: 'password123',
      })
      .expect(201);

    expect(response.body.access_token).toBeDefined();
    adminToken = response.body.access_token;
  });

  it('3. Crear Área (como Admin)', async () => {
    const response = await request(app.getHttpServer())
      .post('/areas')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        name: 'Soporte Técnico',
        code: 'SUP',
        description: 'Área de soporte',
      })
      .expect(201);

    expect(response.body._id).toBeDefined();
    areaId = response.body._id;
  });

  it('4. Crear Agente y asignarlo al Área (como Admin)', async () => {
    // Nota: El endpoint de users permite crear usuarios con rol específico si eres Admin
    const response = await request(app.getHttpServer())
      .post('/users')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        name: 'Agente Soporte',
        email: 'agent@test.com',
        password: 'password123',
        role: UserRole.AGENT,
        area: areaId,
      })
      .expect(201);

    expect(response.body._id).toBeDefined();
    agentId = response.body._id;
  });

  it('5. Login Agente', async () => {
    const response = await request(app.getHttpServer())
      .post('/auth/login')
      .send({
        email: 'agent@test.com',
        password: 'password123',
      })
      .expect(201);

    agentToken = response.body.access_token;
  });

  it('6. Registrar Cliente (Público)', async () => {
    const response = await request(app.getHttpServer())
      .post('/auth/register')
      .send({
        name: 'Cliente Test',
        email: 'client@test.com',
        password: 'password123',
      })
      .expect(201);

    // El registro devuelve el token directamente
    expect(response.body.access_token).toBeDefined();
    clientToken = response.body.access_token;
    
    // Decodificar token para obtener ID (o consultar perfil)
    // Para simplificar, haremos login de nuevo o usaremos usersService para buscarlo
    const client = await usersService.findByEmail('client@test.com');
    expect(client).toBeDefined();
    clientId = client!._id.toString();
  });

  it('7. Crear Proyecto (como Cliente)', async () => {
    const response = await request(app.getHttpServer())
      .post('/proyectos')
      .set('Authorization', `Bearer ${clientToken}`)
      .send({
        name: 'Proyecto Web',
        type: ProjectType.SOFTWARE_DEV,
        clientId: clientId, // El controlador lo sobrescribe con el ID del token, pero el DTO lo pide
      })
      .expect(201);

    expect(response.body._id).toBeDefined();
    projectId = response.body._id;
  });

  it('8. Crear Reclamo (como Cliente)', async () => {
    const response = await request(app.getHttpServer())
      .post('/claims')
      .set('Authorization', `Bearer ${clientToken}`)
      .send({
        title: 'Error en Login',
        description: 'No puedo ingresar al sistema',
        type: ClaimType.TECHNICAL_SUPPORT,
        priority: ClaimPriority.HIGH,
        criticality: ClaimCriticality.MEDIUM,
        projectId: projectId,
        clientId: clientId, // Requerido por DTO
        areaId: areaId,     // Asignamos al área de soporte
      })
      .expect(201);

    expect(response.body._id).toBeDefined();
    claimId = response.body._id;
  });

  it('9. Verificar Reclamo (como Cliente)', async () => {
    const response = await request(app.getHttpServer())
      .get('/claims')
      .set('Authorization', `Bearer ${clientToken}`)
      .expect(200);

    expect(response.body).toBeInstanceOf(Array);
    expect(response.body.length).toBeGreaterThan(0);
    expect(response.body[0]._id).toBe(claimId);
  });

  it('10. Verificar Reclamo (como Agente del Área)', async () => {
    const response = await request(app.getHttpServer())
      .get('/claims')
      .set('Authorization', `Bearer ${agentToken}`)
      .expect(200);

    expect(response.body).toBeInstanceOf(Array);
    // El agente debe ver el reclamo porque pertenece al área asignada
    const claim = response.body.find((c) => c._id === claimId);
    expect(claim).toBeDefined();
  });
});
