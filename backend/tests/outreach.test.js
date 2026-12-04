import { describe, it, expect, vi, beforeEach } from 'vitest';
import request from 'supertest';

vi.mock('../src/services/aiService.js', () => ({
  isAIConfigured: () => true,
  generateCompletion: vi.fn(),
  parseJSONResponse: vi.fn(),
}));

import app from '../src/app.js';
import * as aiService from '../src/services/aiService.js';

const validBody = {
  productName: 'Hand-block Printed Cotton Sarees',
  productDescription: 'Traditional hand-block printed cotton sarees from Jaipur using natural dyes.',
  targetCountry: 'AU',
  buyerType: 'Boutique fashion retailer',
  preferredTone: 'Professional and warm',
};

const mockEmailData = {
  subject: 'Introducing Authentic Hand-block Printed Sarees from India',
  introduction: 'We are a small artisan collective from Jaipur, India.',
  body: 'Dear Buyer,\n\nWe would like to introduce our collection...',
  callToAction: 'We would love to send you a sample kit.',
};

describe('POST /api/outreach/generate', () => {
  beforeEach(() => vi.clearAllMocks());

  it('returns 200 with email data', async () => {
    aiService.generateCompletion.mockResolvedValue(JSON.stringify(mockEmailData));
    aiService.parseJSONResponse.mockReturnValue(mockEmailData);

    const res = await request(app).post('/api/outreach/generate').send(validBody);
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data).toHaveProperty('subject');
    expect(res.body.data).toHaveProperty('body');
  });

  it('returns 400 for missing required fields', async () => {
    const res = await request(app)
      .post('/api/outreach/generate')
      .send({ productName: 'Only name' });
    expect(res.status).toBe(400);
  });

  it('returns 400 for unsupported country', async () => {
    const res = await request(app)
      .post('/api/outreach/generate')
      .send({ ...validBody, targetCountry: 'XX' });
    expect(res.status).toBe(400);
  });

  it('returns 503 when AI is not configured', async () => {
    const err = new Error('AI not configured'); err.code = 'CONFIG_ERROR';
    aiService.generateCompletion.mockRejectedValue(err);

    const res = await request(app).post('/api/outreach/generate').send(validBody);
    expect(res.status).toBe(503);
    expect(res.body.success).toBe(false);
  });
});
