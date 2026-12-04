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
  productName: 'Brass Dhokra Figurine',
  productCategory: 'Handicrafts & Artware',
  targetCountry: 'US',
};

const mockMarketData = {
  disclaimer: 'AI-generated preliminary insights only.',
  overview: 'The US market has strong demand for artisan crafts.',
  opportunities: ['Growing interest in fair trade products'],
  customerSegments: ['Ethical consumers', 'Museum gift shops'],
  culturalConsiderations: ['Storytelling is valued'],
  competitorResearchSuggestions: ['Search Etsy for comparable products'],
  challenges: ['Competing with mass-produced items'],
  nextSteps: ['Register on export portals'],
};

describe('POST /api/market/analyze', () => {
  beforeEach(() => vi.clearAllMocks());

  it('returns 200 with market data on valid input', async () => {
    aiService.generateCompletion.mockResolvedValue(JSON.stringify(mockMarketData));
    aiService.parseJSONResponse.mockReturnValue(mockMarketData);

    const res = await request(app).post('/api/market/analyze').send(validBody);
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data).toHaveProperty('disclaimer');
    expect(res.body.meta.countryCode).toBe('US');
  });

  it('returns 400 for missing fields', async () => {
    const res = await request(app).post('/api/market/analyze').send({ productName: 'Test' });
    expect(res.status).toBe(400);
  });

  it('returns 400 for unsupported country code', async () => {
    const res = await request(app)
      .post('/api/market/analyze')
      .send({ ...validBody, targetCountry: 'XX' });
    expect(res.status).toBe(400);
  });

  it('returns 502 on AI error', async () => {
    const err = new Error('timeout'); err.code = 'AI_ERROR';
    aiService.generateCompletion.mockRejectedValue(err);

    const res = await request(app).post('/api/market/analyze').send(validBody);
    expect(res.status).toBe(502);
  });
});
