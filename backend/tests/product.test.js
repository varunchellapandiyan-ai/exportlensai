import { describe, it, expect, vi, beforeEach } from 'vitest';
import request from 'supertest';

// Mock the AI service before importing app
vi.mock('../src/services/aiService.js', () => ({
  isAIConfigured: () => true,
  generateCompletion: vi.fn(),
  parseJSONResponse: vi.fn(),
}));

import app from '../src/app.js';
import * as aiService from '../src/services/aiService.js';

const validBody = {
  name: 'Hand-woven Pashmina Shawl',
  category: 'Apparel & Textiles',
  description: 'A luxurious hand-woven shawl made from authentic Kashmiri Pashmina wool.',
  materials: 'Pure Pashmina wool',
  targetCustomer: 'Luxury fashion consumers',
  targetCountry: 'United Kingdom',
};

const mockProductData = {
  internationalDescription: 'An exquisite hand-woven Pashmina shawl.',
  highlights: ['100% authentic Pashmina', 'Hand-woven by artisans'],
  positioning: 'Premium luxury textile for discerning consumers.',
  customerSegments: ['Luxury buyers', 'Fashion boutiques'],
  keywords: ['Pashmina', 'luxury', 'handwoven'],
  packagingConsiderations: ['Use acid-free tissue paper'],
  suggestedHsRange: 'Chapter 61 — Knitted clothing',
  hsDisclaimer: 'Verify with customs broker.',
};

describe('POST /api/product/analyze', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('returns 200 with product data on valid input', async () => {
    aiService.generateCompletion.mockResolvedValue(JSON.stringify(mockProductData));
    aiService.parseJSONResponse.mockReturnValue(mockProductData);

    const res = await request(app).post('/api/product/analyze').send(validBody);

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data).toMatchObject({ internationalDescription: expect.any(String) });
  });

  it('returns 400 when required fields are missing', async () => {
    const res = await request(app)
      .post('/api/product/analyze')
      .send({ name: 'Only name' });

    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
  });

  it('returns 400 when description is too short', async () => {
    const res = await request(app)
      .post('/api/product/analyze')
      .send({ ...validBody, description: 'Short' });

    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
  });

  it('returns 502 when AI service throws', async () => {
    const aiErr = new Error('AI provider error');
    aiErr.code = 'AI_ERROR';
    aiService.generateCompletion.mockRejectedValue(aiErr);
    aiService.parseJSONResponse.mockImplementation(() => { throw aiErr; });

    const res = await request(app).post('/api/product/analyze').send(validBody);
    expect(res.status).toBe(502);
    expect(res.body.success).toBe(false);
  });
});
