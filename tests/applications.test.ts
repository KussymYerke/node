import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { createApp } from '../src/app.js';

const studentId = '33333333-3333-4333-8333-333333333333';

const validBody = {
  studentId,
  programCode: 'SE-BSC',
  motivation: 'I want to study software engineering and create reliable digital products.',
};

describe('University Services Backend API', () => {
  it('returns health and request id', async () => {
    const response = await request(createApp({ seedApplications: false }))
      .get('/health')
      .set('x-request-id', 'test-request-id');

    expect(response.status).toBe(200);
    expect(response.headers['x-request-id']).toBe('test-request-id');
    expect(response.body.success).toBe(true);
    expect(response.body.data.status).toBe('ok');
  });

  it('returns 400 for malformed JSON and keeps requestId', async () => {
    const response = await request(createApp({ seedApplications: false }))
      .post('/api/applications')
      .set('Content-Type', 'application/json')
      .set('x-request-id', 'malformed-json-test')
      .send('{"studentId":');

    expect(response.status).toBe(400);
    expect(response.body.error.code).toBe('INVALID_JSON');
    expect(response.body.requestId).toBe('malformed-json-test');
  });

  it('rejects an invalid application before service execution', async () => {
    const response = await request(createApp({ seedApplications: false }))
      .post('/api/applications')
      .send({ studentId: 'not-a-uuid', programCode: 'x', motivation: 'too short' });

    expect(response.status).toBe(400);
    expect(response.body.success).toBe(false);
    expect(response.body.error.code).toBe('VALIDATION_ERROR');
    expect(response.body.error.details.length).toBeGreaterThan(0);
    expect(response.body.error).not.toHaveProperty('stack');
  });

  it('creates, reads and lists an application with pagination metadata', async () => {
    const app = createApp({ seedApplications: false });

    const created = await request(app).post('/api/applications').send(validBody);
    expect(created.status).toBe(201);
    expect(created.body.data.status).toBe('DRAFT');
    expect(created.body.data.programCode).toBe('SE-BSC');
    expect(created.headers.location).toBe(`/api/applications/${created.body.data.id}`);

    const fetched = await request(app).get(`/api/applications/${created.body.data.id}`);
    expect(fetched.status).toBe(200);
    expect(fetched.body.data.studentId).toBe(studentId);

    const listed = await request(app).get(
      '/api/applications?status=DRAFT&page=1&limit=10&sort=createdAt:desc',
    );
    expect(listed.status).toBe(200);
    expect(listed.body.data).toHaveLength(1);
    expect(listed.body.meta).toEqual({ page: 1, limit: 10, total: 1, totalPages: 1 });
  });

  it('returns 409 for a duplicate active application', async () => {
    const app = createApp({ seedApplications: false });

    await request(app).post('/api/applications').send(validBody);
    const duplicate = await request(app).post('/api/applications').send(validBody);

    expect(duplicate.status).toBe(409);
    expect(duplicate.body.error.code).toBe('CONFLICT');
  });

  it('updates and soft deletes an application', async () => {
    const app = createApp({ seedApplications: false });
    const created = await request(app).post('/api/applications').send(validBody);
    const id = created.body.data.id as string;

    const updated = await request(app)
      .patch(`/api/applications/${id}`)
      .send({
        status: 'REJECTED',
        rejectionReason: 'Required documents were not provided.',
      });

    expect(updated.status).toBe(200);
    expect(updated.body.data.status).toBe('REJECTED');
    expect(updated.body.data.rejectionReason).toBe('Required documents were not provided.');

    const removed = await request(app).delete(`/api/applications/${id}`);
    expect(removed.status).toBe(204);

    const missing = await request(app).get(`/api/applications/${id}`);
    expect(missing.status).toBe(404);
    expect(missing.body.error.code).toBe('NOT_FOUND');
  });

  it('validates pagination limits and unknown routes', async () => {
    const invalidLimit = await request(createApp()).get('/api/applications?limit=1000');
    expect(invalidLimit.status).toBe(400);

    const unknown = await request(createApp()).get('/api/unknown');
    expect(unknown.status).toBe(404);
    expect(unknown.body.error.code).toBe('ROUTE_NOT_FOUND');
  });
});
