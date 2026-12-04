import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import request from 'supertest';
import app from '../src/app.js';

describe('GET /api/health', () => {
  it('returns status ok when AI is not configured', async () => {
    const original = process.env.AI_API_KEY;
    delete process.env.AI_API_KEY;

    const res = await request(app).get('/api/health');
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.status).toBe('ok');
    expect(res.body.data.configured).toBe(false);

    process.env.AI_API_KEY = original;
  });

  it('returns configured=true when AI_API_KEY is set', async () => {
    process.env.AI_API_KEY = 'test-key';
    process.env.AI_MODEL = 'test-model';

    const res = await request(app).get('/api/health');
    expect(res.status).toBe(200);
    expect(res.body.data.configured).toBe(true);
    expect(res.body.data.model).toBe('test-model');

    delete process.env.AI_API_KEY;
    delete process.env.AI_MODEL;
  });
});

describe('GET /api/static/countries', () => {
  it('returns a list of countries', async () => {
    const res = await request(app).get('/api/static/countries');
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(Array.isArray(res.body.data)).toBe(true);
    expect(res.body.data.length).toBeGreaterThan(0);
    expect(res.body.data[0]).toHaveProperty('code');
    expect(res.body.data[0]).toHaveProperty('name');
  });
});

describe('GET /api/static/categories', () => {
  it('returns a list of categories', async () => {
    const res = await request(app).get('/api/static/categories');
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(Array.isArray(res.body.data)).toBe(true);
    expect(res.body.data.length).toBeGreaterThan(0);
  });
});

describe('404 handler', () => {
  it('returns 404 for unknown routes', async () => {
    const res = await request(app).get('/api/nonexistent');
    expect(res.status).toBe(404);
    expect(res.body.success).toBe(false);
  });
});
