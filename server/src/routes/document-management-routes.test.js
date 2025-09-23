import request from 'supertest';
import express from 'express';
import documentRoutes from './document-management-routes.js';

// Mock Supabase
jest.mock('../utils/supabase-server-client.js', () => ({
  getSupabase: () => ({
    from: (table) => ({
      select: (columns) => ({
        eq: (column, value) => ({
          single: () => Promise.resolve({
            data: table === 'tenders' ? { id: value, created_by: 'anonymous' } : null,
            error: null
          }),
          order: () => ({
            limit: () => Promise.resolve({ data: [], error: null })
          })
        }),
        eq: (column, value) => ({
          single: () => Promise.resolve({
            data: table === 'tenders' ? { id: value, created_by: 'anonymous' } : null,
            error: null
          })
        }),
        order: () => ({
          limit: () => Promise.resolve({ data: [], error: null })
        })
      }),
      insert: (data) => Promise.resolve({
        data: Array.isArray(data) ? data.map((item, index) => ({ ...item, id: `mock-${index}` })) : [{ ...data, id: 'mock-1' }],
        error: null
      }),
      update: (updates) => ({
        eq: (column, value) => Promise.resolve({
          data: { ...updates, id: value },
          error: null
        })
      }),
      delete: () => ({
        eq: () => Promise.resolve({ error: null })
      })
    }),
    storage: {
      from: () => ({
        upload: () => Promise.resolve({ data: { path: 'mock-path' }, error: null }),
        remove: () => Promise.resolve({ error: null }),
        createSignedUrl: () => Promise.resolve({ data: { signedUrl: 'https://mock-signed-url.com' }, error: null })
      })
    }
  })
}));

describe('Document Management Routes', () => {
  let app;

  beforeEach(() => {
    app = express();
    app.use(express.json());
    app.use('/api/documents', documentRoutes);

    // Mock fetch for document downloads
    global.fetch = jest.fn();
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('POST /api/documents/queue', () => {
    test('should successfully queue documents', async () => {
      const mockDocuments = [
        {
          url: 'https://www.etenders.gov.za/home/Download?blobName=test-doc.pdf',
          type: 'main',
          source: 'government_api',
          name: 'Test Tender Document.pdf',
          priority: 2
        }
      ];

      const response = await request(app)
        .post('/api/documents/queue')
        .set('x-user-id', 'test-user')
        .send({
          tenderId: 'test-tender-123',
          documents: mockDocuments,
          options: { source: 'government_api' }
        });

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveProperty('tender_id', 'test-tender-123');
      expect(response.body.data).toHaveProperty('queued_documents', 1);
    });

    test('should reject requests without tenderId', async () => {
      const response = await request(app)
        .post('/api/documents/queue')
        .set('x-user-id', 'test-user')
        .send({
          documents: [{ url: 'test-url', type: 'main' }]
        });

      expect(response.status).toBe(400);
      expect(response.body.error).toBe('tenderId is required');
    });

    test('should reject requests without documents', async () => {
      const response = await request(app)
        .post('/api/documents/queue')
        .set('x-user-id', 'test-user')
        .send({
          tenderId: 'test-tender-123',
          documents: []
        });

      expect(response.status).toBe(400);
      expect(response.body.error).toBe('documents array is required and must not be empty');
    });

    test('should reject unauthorized access to tender', async () => {
      // Mock to simulate unauthorized access
      const mockSupabase = require('../utils/supabase-server-client.js').getSupabase;
      mockSupabase.mockReturnValueOnce({
        from: () => ({
          select: () => ({
            eq: () => ({
              single: () => Promise.resolve({
                data: { id: 'test-tender-123', created_by: 'other-user' },
                error: null
              })
            })
          })
        })
      });

      const response = await request(app)
        .post('/api/documents/queue')
        .set('x-user-id', 'test-user')
        .send({
          tenderId: 'test-tender-123',
          documents: [{ url: 'test-url', type: 'main' }]
        });

      expect(response.status).toBe(403);
      expect(response.body.error).toBe('Access denied: You do not have permission to add documents to this tender');
    });

    test('should allow anonymous access to anonymous tenders', async () => {
      const response = await request(app)
        .post('/api/documents/queue')
        .set('x-user-id', 'anonymous')
        .send({
          tenderId: 'test-tender-123',
          documents: [{ url: 'test-url', type: 'main' }]
        });

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
    });
  });

  describe('GET /api/documents/health', () => {
    test('should return health status', async () => {
      const response = await request(app)
        .get('/api/documents/health');

      expect(response.status).toBe(200);
      expect(response.body.service).toBe('document-retrieval');
      expect(response.body.status).toBe('routing working');
    });
  });

  describe('DELETE /api/documents/:documentId', () => {
    test('should successfully delete a document', async () => {
      const response = await request(app)
        .delete('/api/documents/test-doc-123')
        .set('x-user-id', 'test-user');

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.message).toBe('Document deleted successfully');
    });

    test('should reject deletion of non-existent document', async () => {
      // Mock to simulate document not found
      const mockSupabase = require('../utils/supabase-server-client.js').getSupabase;
      mockSupabase.mockReturnValueOnce({
        from: () => ({
          select: () => ({
            eq: () => ({
              single: () => Promise.resolve({ data: null, error: { message: 'Not found' } })
            })
          })
        })
      });

      const response = await request(app)
        .delete('/api/documents/non-existent-doc')
        .set('x-user-id', 'test-user');

      expect(response.status).toBe(404);
      expect(response.body.error).toBe('Document not found');
    });
  });

  describe('GET /api/documents/download/:documentId', () => {
    test('should return download URL for document', async () => {
      const response = await request(app)
        .get('/api/documents/download/test-doc-123')
        .set('x-user-id', 'test-user');

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveProperty('download_url');
      expect(response.body.data.download_url).toBe('https://mock-signed-url.com');
    });
  });

  describe('POST /api/documents/retry-download', () => {
    test('should retry failed downloads', async () => {
      const response = await request(app)
        .post('/api/documents/retry-download')
        .set('x-user-id', 'test-user')
        .send({ tenderId: 'test-tender-123' });

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.message).toContain('Retry scheduled');
    });
  });
});
