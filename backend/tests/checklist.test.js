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
  productCategory: 'Handicrafts & Artware',
  destinationCountry: 'GB',
  businessType: 'Small artisan',
};

const mockChecklistData = {
  groups: [
    {
      id: 'business',
      title: 'Business Preparation',
      icon: '🏢',
      items: [
        {
          id: 'iec-code',
          title: 'Obtain IEC Code',
          description: 'Register for Importer Exporter Code from DGFT.',
          effort: 'Medium',
          officialLinkKey: 'iec_registration',
        },
      ],
    },
  ],
};

describe('POST /api/checklist/generate', () => {
  beforeEach(() => vi.clearAllMocks());

  it('returns 200 with checklist groups', async () => {
    aiService.generateCompletion.mockResolvedValue(JSON.stringify(mockChecklistData));
    aiService.parseJSONResponse.mockReturnValue(mockChecklistData);

    const res = await request(app).post('/api/checklist/generate').send(validBody);
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(Array.isArray(res.body.data.groups)).toBe(true);
  });

  it('injects official links from static data (not AI output)', async () => {
    aiService.generateCompletion.mockResolvedValue(JSON.stringify(mockChecklistData));
    aiService.parseJSONResponse.mockReturnValue(mockChecklistData);

    const res = await request(app).post('/api/checklist/generate').send(validBody);
    const item = res.body.data.groups[0].items[0];
    // Should have officialLink injected, not the raw officialLinkKey
    expect(item).toHaveProperty('officialLink');
    expect(item).not.toHaveProperty('officialLinkKey');
    expect(item.officialLink.url).toContain('dgft');
  });

  it('returns 400 for missing fields', async () => {
    const res = await request(app).post('/api/checklist/generate').send({});
    expect(res.status).toBe(400);
  });

  it('returns 400 for unsupported country', async () => {
    const res = await request(app)
      .post('/api/checklist/generate')
      .send({ ...validBody, destinationCountry: 'ZZ' });
    expect(res.status).toBe(400);
  });
});
