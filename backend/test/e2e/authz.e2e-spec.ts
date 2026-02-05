import { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { AppModule } from '../../src/app.module';

describe('Autorización e2e', () => {
  let app: INestApplication;
  let http: any;
  let adminToken: string;
  let agentToken: string;
  let clientToken: string;
  let clientId: string;
  let areaId: string;
  let projectId: string;
  let claimId: string;

  const login = async (email: string, password: string) => {
    const res = await http.post('/auth/login').send({ email, password });
    return res.body.access_token as string;
  };

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();
    app = moduleRef.createNestApplication();
    await app.init();
    http = request(app.getHttpServer());
    adminToken = await login('admin@company.com', 'admin123password');
    agentToken = await login('agent@company.com', 'agent123password');
    clientToken = await login('cliente@test.com', 'password123');
    const usersRes = await http
      .get('/users')
      .set('Authorization', `Bearer ${adminToken}`);
    clientId = usersRes.body.find((u: any) => u.email === 'cliente@test.com')._id;
  });

  afterAll(async () => {
    await app.close();
  });

  it('Areas: admin puede crear y cliente es 403', async () => {
    const resAdmin = await http
      .post('/areas')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        name: 'QA E2E',
        code: 'QA-E2E',
        description: 'Prueba',
        isInternal: false,
      });
    expect(resAdmin.status).toBe(201);
    areaId = resAdmin.body._id;
    const resClient = await http
      .post('/areas')
      .set('Authorization', `Bearer ${clientToken}`)
      .send({
        name: 'QA E2E 2',
        code: 'QA-E2E2',
        description: 'Prueba',
        isInternal: false,
      });
    expect(resClient.status).toBe(403);
  });

  it('Projects: cliente puede crear, agente no puede actualizar', async () => {
    const createRes = await http
      .post('/projects')
      .set('Authorization', `Bearer ${clientToken}`)
      .send({
        name: 'Proyecto E2E',
        type: 'Software Development',
        description: 'Prueba',
        clientId,
      });
    expect(createRes.status).toBe(201);
    projectId = createRes.body._id;
    const adminUpdate = await http
      .patch(`/projects/${projectId}`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ description: 'Actualizado' });
    expect(adminUpdate.status).toBe(200);
    const agentUpdate = await http
      .patch(`/projects/${projectId}`)
      .set('Authorization', `Bearer ${agentToken}`)
      .send({ description: 'No debería' });
    expect(agentUpdate.status).toBe(403);
  });

  it('Claims: cliente crea reclamo y agente agrega comentario interno, cliente 403', async () => {
    const createClaim = await http
      .post('/claims')
      .set('Authorization', `Bearer ${clientToken}`)
      .send({
        title: 'Falla e2e',
        description: 'No funciona',
        type: 'Soporte Técnico',
        priority: 'Media',
        criticality: 'Baja',
        clientId,
        projectId,
        areaId,
      });
    expect(createClaim.status).toBe(201);
    claimId = createClaim.body._id;
    const agentComment = await http
      .post(`/claims/${claimId}/comments`)
      .set('Authorization', `Bearer ${agentToken}`)
      .send({ message: 'Investigando' });
    expect(agentComment.status).toBe(201);
    const clientComment = await http
      .post(`/claims/${claimId}/comments`)
      .set('Authorization', `Bearer ${clientToken}`)
      .send({ message: 'No debería' });
    expect(clientComment.status).toBe(403);
  });

  it('Reports: admin accede a dashboard y cliente 403', async () => {
    const adminRes = await http
      .get('/reports/dashboard')
      .set('Authorization', `Bearer ${adminToken}`);
    expect(adminRes.status).toBe(200);
    const clientRes = await http
      .get('/reports/dashboard')
      .set('Authorization', `Bearer ${clientToken}`);
    expect(clientRes.status).toBe(403);
  });

  it('Users: admin lista usuarios y cliente 403', async () => {
    const adminRes = await http
      .get('/users')
      .set('Authorization', `Bearer ${adminToken}`);
    expect(adminRes.status).toBe(200);
    const clientRes = await http
      .get('/users')
      .set('Authorization', `Bearer ${clientToken}`);
    expect(clientRes.status).toBe(403);
  });

  it('Auth: login inválido 401', async () => {
    const res = await http.post('/auth/login').send({
      email: 'cliente@test.com',
      password: 'incorrecta',
    });
    expect(res.status).toBe(401);
  });
});
