// Integration tests: real Express app + in-memory MongoDB.
const request = require('supertest');
const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');

process.env.JWT_SECRET = 'test-secret';
process.env.NODE_ENV = 'test';
const app = require('../src/app');

let mongo;
let token;
let serviceId;

const authed = (req) => req.set('Authorization', `Bearer ${token}`);

beforeAll(async () => {
  mongo = await MongoMemoryServer.create();
  await mongoose.connect(mongo.getUri());
});

afterAll(async () => {
  await mongoose.disconnect();
  await mongo.stop();
});

describe('auth', () => {
  it('registers, rejects duplicates, and logs in', async () => {
    const body = { name: 'Test User', email: 'test@example.com', password: 'password123' };
    const reg = await request(app).post('/api/auth/register').send(body);
    expect(reg.status).toBe(201);
    expect(reg.body.token).toBeTruthy();
    expect(reg.body.user.passwordHash).toBeUndefined();

    expect((await request(app).post('/api/auth/register').send(body)).status).toBe(409);

    const login = await request(app).post('/api/auth/login').send({ email: body.email, password: body.password });
    expect(login.status).toBe(200);
    token = login.body.token;

    const bad = await request(app).post('/api/auth/login').send({ email: body.email, password: 'wrong-pass' });
    expect(bad.status).toBe(401);
  });

  it('rejects invalid input with field details', async () => {
    const res = await request(app).post('/api/auth/register').send({ name: 'A', email: 'x', password: '1' });
    expect(res.status).toBe(400);
    expect(res.body.details.length).toBeGreaterThan(0);
  });

  it('blocks protected routes without a token', async () => {
    expect((await request(app).get('/api/services')).status).toBe(401);
    expect((await request(app).get('/api/services').set('Authorization', 'Bearer nope')).status).toBe(401);
  });
});

describe('services', () => {
  it('creates and lists services, and blocks duplicates', async () => {
    const res = await authed(request(app).post('/api/services')).send({ name: 'auth-api' });
    expect(res.status).toBe(201);
    serviceId = res.body.data._id;

    expect((await authed(request(app).post('/api/services')).send({ name: 'auth-api' })).status).toBe(409);
    const list = await authed(request(app).get('/api/services'));
    expect(list.body.data).toHaveLength(1);
  });
});

describe('deployments', () => {
  it('logs deployments and filters by status', async () => {
    await authed(request(app).post('/api/deployments')).send({ service: serviceId, version: 'v1.0.0', status: 'success' });
    await authed(request(app).post('/api/deployments')).send({ service: serviceId, version: 'v1.0.1', status: 'failed' });

    const failed = await authed(request(app).get('/api/deployments?status=failed'));
    expect(failed.body.total).toBe(1);
    expect(failed.body.data[0].version).toBe('v1.0.1');
  });

  it('returns 404 for an unknown service and 400 for a bad status', async () => {
    const ghost = '64b7f0c2a1b2c3d4e5f60718';
    expect((await authed(request(app).post('/api/deployments')).send({ service: ghost, version: 'v1', status: 'success' })).status).toBe(404);
    expect((await authed(request(app).post('/api/deployments')).send({ service: serviceId, version: 'v1', status: 'done' })).status).toBe(400);
  });
});

describe('incidents', () => {
  let incidentId;

  it('opens an incident with an initial timeline entry', async () => {
    const res = await authed(request(app).post('/api/incidents')).send({ service: serviceId, title: 'Login failing', severity: 'SEV1' });
    expect(res.status).toBe(201);
    expect(res.body.data.status).toBe('open');
    expect(res.body.data.timeline).toHaveLength(1);
    incidentId = res.body.data._id;
  });

  it('follows the status workflow and rejects invalid moves', async () => {
    const patch = (status) => authed(request(app).patch(`/api/incidents/${incidentId}/status`)).send({ status });

    expect((await patch('investigating')).status).toBe(200);
    const resolved = await patch('resolved');
    expect(resolved.status).toBe(200);
    expect(resolved.body.data.resolvedAt).toBeTruthy();

    expect((await patch('open')).status).toBe(409); // resolved -> open is not allowed
    const reopened = await patch('investigating');
    expect(reopened.body.data.resolvedAt).toBeNull();
    expect(reopened.body.data.timeline.length).toBe(4);
  });

  it('searches by title and escapes regex characters', async () => {
    const found = await authed(request(app).get('/api/incidents?q=login'));
    expect(found.body.total).toBe(1);
    const weird = await authed(request(app).get('/api/incidents?q=' + encodeURIComponent('(*')));
    expect(weird.status).toBe(200);
    expect(weird.body.total).toBe(0);
  });

  it('returns 400 for a malformed id', async () => {
    expect((await authed(request(app).get('/api/incidents/not-an-id'))).status).toBe(400);
  });
});

describe('dashboard and deletion rules', () => {
  it('computes the summary', async () => {
    const res = await authed(request(app).get('/api/dashboard/summary'));
    expect(res.status).toBe(200);
    expect(res.body.openIncidents).toBe(1);
    expect(res.body.incidentsBySeverity.SEV1).toBe(1);
    expect(res.body.changeFailureRate).toBe(50);
    expect(res.body.recentDeployments.length).toBe(2);
  });

  it('refuses to delete a service that has history', async () => {
    expect((await authed(request(app).delete(`/api/services/${serviceId}`))).status).toBe(409);
  });
});
