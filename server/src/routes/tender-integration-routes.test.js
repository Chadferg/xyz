import request from 'supertest';
import express from 'express';
import tenderRoutes from './tender-integration-routes.js';

// Mock Supabase
jest.mock('../utils/supabase-server-client.js', () => ({
  getSupabase: () => ({
    from: (table) => ({
      select: () => ({
        eq: () => ({
          single: () => Promise.resolve({ data: null, error: null }),
          order: () => ({
            limit: () => Promise.resolve({ data: [], error: null })
          })
        }),
        order: () => ({
          limit: () => Promise.resolve({ data: [], error: null })
        })
      }),
      insert: (data) => {
        // Mock successful tender import
        if (table === 'tenders' && data.length > 0) {
          const mockImported = data.map(tender => ({
            ...tender,
            id: `mock-${Date.now()}`,
            created_at: new Date().toISOString()
          }));
          return Promise.resolve({ data: mockImported, error: null });
        }
        return Promise.resolve({ data: [], error: null });
      },
      update: () => ({
        eq: () => Promise.resolve({ data: null, error: null })
      }),
      delete: () => ({
        eq: () => Promise.resolve({ error: null })
      })
    })
  })
}));

// Mock fetch globally for API tests
global.fetch = jest.fn();

const app = express();
app.use(express.json());
app.use('/api/tender-integration', tenderRoutes);

describe('Tender Integration Routes', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('POST /api/tender-integration/test-monitor', () => {
    test('should return empty results when OCDS API fails', async () => {
      // Mock failed OCDS API call
      global.fetch.mockRejectedValue(new Error('Network Error'));

      const response = await request(app)
        .post('/api/tender-integration/test-monitor')
        .send({
          monitorConfig: {
            filters: {
              categories: ['clinics'],
              provinces: ['Gauteng']
            }
          }
        });

      expect(response.status).toBe(500);
      expect(response.body).toHaveProperty('error');
      expect(response.body.error).toContain('OCDS API call failed');
      expect(response.body).toHaveProperty('note');
    });

    test('should return filtered results when OCDS API succeeds', async () => {
      // Mock successful OCDS API response
      const mockOcdsResponse = {
        releases: [
          {
            ocid: 'ocds-test-123',
            tender: {
              title: 'Healthcare Equipment Supply',
              description: 'Medical supplies for clinics',
              mainProcurementCategory: 'goods',
              value: { amount: 50000, currency: 'ZAR' }
            },
            parties: [
              {
                name: 'Department of Health',
                roles: ['buyer'],
                address: { region: 'Gauteng' }
              }
            ],
            tenderPeriod: {
              endDate: '2025-12-01T00:00:00Z'
            }
          }
        ]
      };

      global.fetch.mockResolvedValue({
        ok: true,
        json: () => Promise.resolve(mockOcdsResponse),
        headers: new Headers(),
        status: 200
      });

      const response = await request(app)
        .post('/api/tender-integration/test-monitor')
        .send({
          monitorConfig: {
            filters: {
              categories: ['clinics', 'medical supplies'],
              provinces: ['Gauteng'],
              organizations: ['Department of Health']
            }
          }
        });

      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty('success', true);
      expect(response.body).toHaveProperty('data');
      expect(response.body.data).toHaveProperty('tenders_found');
      expect(response.body.data).toHaveProperty('sample_tenders');
      expect(response.body.data).toHaveProperty('note');
      expect(response.body.data.note).toBe('Real OCDS data retrieved successfully');
    });

    test('should handle category filtering correctly', async () => {
      const mockOcdsResponse = {
        releases: [
          {
            ocid: 'ocds-test-123',
            tender: {
              title: 'School Furniture Supply',
              description: 'Educational supplies for schools',
              mainProcurementCategory: 'goods',
              value: { amount: 25000, currency: 'ZAR' }
            },
            parties: [
              {
                name: 'Department of Education',
                roles: ['buyer'],
                address: { region: 'Gauteng' }
              }
            ],
            tenderPeriod: {
              endDate: '2025-12-01T00:00:00Z'
            }
          },
          {
            ocid: 'ocds-test-456',
            tender: {
              title: 'Hospital Construction',
              description: 'New hospital building',
              mainProcurementCategory: 'works',
              value: { amount: 2000000, currency: 'ZAR' }
            },
            parties: [
              {
                name: 'Department of Health',
                roles: ['buyer'],
                address: { region: 'Western Cape' }
              }
            ],
            tenderPeriod: {
              endDate: '2025-12-15T00:00:00Z'
            }
          }
        ]
      };

      global.fetch.mockResolvedValue({
        ok: true,
        json: () => Promise.resolve(mockOcdsResponse),
        headers: new Headers(),
        status: 200
      });

      // Test schools category filter
      const schoolsResponse = await request(app)
        .post('/api/tender-integration/test-monitor')
        .send({
          monitorConfig: {
            filters: {
              categories: ['schools', 'education supplies']
            }
          }
        });

      expect(schoolsResponse.status).toBe(200);
      expect(schoolsResponse.body.data.tenders_found).toBeGreaterThan(0);

      // Test hospitals category filter
      const hospitalsResponse = await request(app)
        .post('/api/tender-integration/test-monitor')
        .send({
          monitorConfig: {
            filters: {
              categories: ['hospitals']
            }
          }
        });

      expect(hospitalsResponse.status).toBe(200);
      expect(hospitalsResponse.body.data.tenders_found).toBeGreaterThan(0);
    });

    test('should handle province filtering', async () => {
      const mockOcdsResponse = {
        releases: [
          {
            ocid: 'ocds-test-123',
            tender: {
              title: 'Gauteng School Supplies',
              description: 'Educational materials',
              mainProcurementCategory: 'goods',
              value: { amount: 15000, currency: 'ZAR' }
            },
            parties: [
              {
                name: 'Gauteng Education Department',
                roles: ['buyer'],
                address: { region: 'Gauteng' }
              }
            ],
            tenderPeriod: {
              endDate: '2025-11-01T00:00:00Z'
            }
          }
        ]
      };

      global.fetch.mockResolvedValue({
        ok: true,
        json: () => Promise.resolve(mockOcdsResponse),
        headers: new Headers(),
        status: 200
      });

      const response = await request(app)
        .post('/api/tender-integration/test-monitor')
        .send({
          monitorConfig: {
            filters: {
              provinces: ['Gauteng']
            }
          }
        });

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data.tenders_found).toBeGreaterThan(0);
    });

    test('should handle complex multi-filter combinations', async () => {
      const mockOcdsResponse = {
        releases: [
          {
            ocid: 'ocds-test-123',
            tender: {
              title: 'Healthcare Equipment for Clinics',
              description: 'Medical supplies delivery service',
              mainProcurementCategory: 'goods',
              value: { amount: 75000, currency: 'ZAR' },
              procurementMethod: 'open'
            },
            parties: [
              {
                name: 'Department of Health',
                roles: ['buyer'],
                address: { region: 'Gauteng' }
              }
            ],
            tenderPeriod: {
              endDate: '2025-10-15T00:00:00Z'
            }
          }
        ]
      };

      global.fetch.mockResolvedValue({
        ok: true,
        json: () => Promise.resolve(mockOcdsResponse),
        headers: new Headers(),
        status: 200
      });

      const response = await request(app)
        .post('/api/tender-integration/test-monitor')
        .send({
          monitorConfig: {
            filters: {
              categories: ['clinics', 'medical supplies'],
              provinces: ['Gauteng', 'Limpopo', 'North West'],
              organizations: ['Department of Health'],
              description: 'medical supplies',
              procurementMethods: ['open'],
              valueRange: 'R50000-R100000'
            }
          }
        });

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data.tenders_found).toBeGreaterThan(0);
      expect(response.body.data.note).toBe('Real OCDS data retrieved successfully');
    });

    test('should handle description keyword search', async () => {
      const mockOcdsResponse = {
        releases: [
          {
            ocid: 'ocds-test-123',
            tender: {
              title: 'COMPUTER EQUIPMENT SUPPLY',
              description: 'Supply and delivery of computer equipment for schools',
              mainProcurementCategory: 'goods',
              value: { amount: 50000, currency: 'ZAR' }
            },
            parties: [
              {
                name: 'Department of Education',
                roles: ['buyer'],
                address: { region: 'Gauteng' }
              }
            ],
            tenderPeriod: {
              endDate: '2025-10-01T00:00:00Z'
            }
          }
        ]
      };

      global.fetch.mockResolvedValue({
        ok: true,
        json: () => Promise.resolve(mockOcdsResponse),
        headers: new Headers(),
        status: 200
      });

      // Test case-insensitive keyword search
      const response = await request(app)
        .post('/api/tender-integration/test-monitor')
        .send({
          monitorConfig: {
            filters: {
              description: 'computer'
            }
          }
        });

      expect(response.status).toBe(200);
      expect(response.body.data.tenders_found).toBeGreaterThan(0);

      // Test that partial matches work
      const anotherResponse = await request(app)
        .post('/api/tender-integration/test-monitor')
        .send({
          monitorConfig: {
            filters: {
              description: 'EDUCATION'
            }
          }
        });

      expect(anotherResponse.status).toBe(200);
      expect(anotherResponse.body.data.tenders_found).toBeGreaterThan(0);
    });

    test('should handle value range filtering correctly', async () => {
      const mockOcdsResponse = {
        releases: [
          {
            ocid: 'ocds-test-123',
            tender: {
              title: 'Small Supplies',
              description: 'Office supplies',
              mainProcurementCategory: 'goods',
              value: { amount: 15000, currency: 'ZAR' }
            },
            parties: [
              {
                name: 'Department of Public Works',
                roles: ['buyer'],
                address: { region: 'Western Cape' }
              }
            ],
            tenderPeriod: {
              endDate: '2025-10-01T00:00:00Z'
            }
          }
        ]
      };

      global.fetch.mockResolvedValue({
        ok: true,
        json: () => Promise.resolve(mockOcdsResponse),
        headers: new Headers(),
        status: 200
      });

      const response = await request(app)
        .post('/api/tender-integration/test-monitor')
        .send({
          monitorConfig: {
            filters: {
              valueRange: 'R10000-R20000'
            }
          }
        });

      expect(response.status).toBe(200);
      expect(response.body.data.tenders_found).toBeGreaterThan(0);

      // Test value outside range should not match
      const outOfRangeResponse = await request(app)
        .post('/api/tender-integration/test-monitor')
        .send({
          monitorConfig: {
            filters: {
              valueRange: 'R50000-R100000'
            }
          }
        });

      expect(outOfRangeResponse.status).toBe(200);
      expect(outOfRangeResponse.body.data.tenders_found).toBe(0);
    });
  });

  describe('POST /api/tender-integration/import-tenders', () => {
    test('should successfully import tenders and queue documents', async () => {
      const response = await request(app)
        .post('/api/tender-integration/import-tenders')
        .send({
          tenders: [
            {
              id: 'test-123',
              title: 'Test Tender',
              description: 'Test description',
              issuing_organization: 'Department of Health',
              estimated_value: 75000,
              currency: 'ZAR',
              location: 'Gauteng',
              bid_submission_deadline: '2025-12-01T00:00:00Z',
              documents: [
                {
                  url: 'https://example.com/doc1.pdf',
                  type: 'main',
                  name: 'Document 1'
                }
              ]
            }
          ]
        });

      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty('success', true);
      expect(response.body).toHaveProperty('data');
      expect(response.body.data).toHaveProperty('imported_count', 1);
      expect(response.body).toHaveProperty('message');
      expect(response.body.message).toContain('Successfully imported 1 tenders');
    });

    test('should reject empty tenders array', async () => {
      const response = await request(app)
        .post('/api/tender-integration/import-tenders')
        .send({ tenders: [] });

      expect(response.status).toBe(400);
      expect(response.body).toHaveProperty('success', false);
      expect(response.body).toHaveProperty('error', 'No tenders provided for import');
    });

    test('should handle request without tenders payload', async () => {
      const response = await request(app)
        .post('/api/tender-integration/import-tenders')
        .send({});

      expect(response.status).toBe(400);
      expect(response.body).toHaveProperty('success', false);
      expect(response.body).toHaveProperty('error', 'No tenders provided for import');
    });
  });

  describe('GET /api/tender-integration/health', () => {
    test('should return service health status', async () => {
      const response = await request(app)
        .get('/api/tender-integration/health');

      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty('service', 'tender-integration');
      expect(response.body).toHaveProperty('status', 'running');
      expect(response.body).toHaveProperty('active_monitors');
      expect(response.body).toHaveProperty('cached_tenders');
      expect(response.body).toHaveProperty('uptime');
    });
  });

  describe('GET /api/tender-integration/sources', () => {
    test('should return available tender sources', async () => {
      const response = await request(app)
        .get('/api/tender-integration/sources');

      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty('sources');
      expect(Array.isArray(response.body.sources)).toBe(true);
      expect(response.body.sources.length).toBeGreaterThan(0);
      expect(response.body.sources[0]).toHaveProperty('id');
      expect(response.body.sources[0]).toHaveProperty('name');
      expect(response.body.sources[0]).toHaveProperty('country', 'South Africa');
    });
  });

  describe('Error Handling', () => {
    test('should handle JSON parsing errors gracefully', async () => {
      global.fetch.mockResolvedValue({
        ok: true,
        text: () => Promise.resolve('invalid json'),
        headers: new Headers(),
        status: 200
      });

      const response = await request(app)
        .post('/api/tender-integration/test-monitor')
        .send({ monitorConfig: { filters: {} } });

      expect(response.status).toBe(500);
      expect(response.body).toHaveProperty('error');
      expect(response.body.error).toContain('OCDS API call failed');
    });

    test('should handle invalid filter parameters', async () => {
      const mockOcdsResponse = {
        releases: [
          {
            ocid: 'ocds-test-123',
            tender: {
              title: 'Test Tender',
              description: 'Test',
              mainProcurementCategory: 'goods',
              value: { amount: 50000, currency: 'ZAR' }
            },
            parties: [{ name: 'Test Org', roles: ['buyer'], address: { region: 'Test' } }],
            tenderPeriod: { endDate: '2025-12-01T00:00:00Z' }
          }
        ]
      };

      global.fetch.mockResolvedValue({
        ok: true,
        json: () => Promise.resolve(mockOcdsResponse),
        headers: new Headers(),
        status: 200
      });

      const response = await request(app)
        .post('/api/tender-integration/test-monitor')
        .send({
          monitorConfig: {
            filters: {
              valueRange: 'invalid-range'
            }
          }
        });

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      // Should still work even with invalid value range
    });

    test('should handle missing monitor configuration', async () => {
      const response = await request(app)
        .post('/api/tender-integration/test-monitor')
        .send({});

      expect(response.status).toBe(200);
      // Should handle missing monitorConfig gracefully
      expect(response.body).toHaveProperty('success');
    });
  });
});
