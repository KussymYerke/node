import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { app } from '../src/app.js';

describe('API without database dependency', () => {
  it('returns health', async () => { const response=await request(app).get('/health'); expect(response.status).toBe(200); });
  it('validates pagination before database call', async () => { const response=await request(app).get('/applications?page=0&limit=500'); expect(response.status).toBe(400); expect(response.body.code).toBe('VALIDATION_ERROR'); });
  it('validates UUID before database call', async () => { const response=await request(app).get('/applications/not-a-uuid'); expect(response.status).toBe(400); });
});
