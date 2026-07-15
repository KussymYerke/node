import request from 'supertest';
import { beforeEach, describe, expect, it } from 'vitest';
import { app } from '../src/app.js';
import { applicationRepository } from '../src/modules/applications/application.repository.js';

const studentId = '11111111-1111-4111-8111-111111111111';

beforeEach(() => {
  applicationRepository.reset();
});

describe('Applications API', () => {
  it('creates and returns an application', async () => {
    const createResponse = await request(app).post('/applications').send({
      studentId,
      universityId: 'KBTU',
      programId: 'Information Systems',
      motivationLetter: 'I want to study information systems and build useful services.',
    });

    expect(createResponse.status).toBe(201);
    expect(createResponse.body.data.status).toBe('DRAFT');

    const listResponse = await request(app).get('/applications?page=1&limit=20');
    expect(listResponse.status).toBe(200);
    expect(listResponse.body.meta.total).toBe(1);
  });

  it('returns 400 for invalid pagination', async () => {
    const response = await request(app).get('/applications?page=0&limit=500');
    expect(response.status).toBe(400);
    expect(response.body.code).toBe('VALIDATION_ERROR');
    expect(response.body.requestId).toBeTypeOf('string');
  });

  it('returns 409 when student already has an active application', async () => {
    const payload = {
      studentId,
      universityId: 'KBTU',
      programId: 'Information Systems',
      motivationLetter: 'I want to study information systems and build useful services.',
    };

    await request(app).post('/applications').send(payload);
    const duplicateResponse = await request(app).post('/applications').send(payload);

    expect(duplicateResponse.status).toBe(409);
    expect(duplicateResponse.body.code).toBe('ACTIVE_APPLICATION_EXISTS');
  });
});
