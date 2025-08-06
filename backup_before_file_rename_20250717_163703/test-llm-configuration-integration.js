import { jest } from '@jest/globals';
import { describe, it, expect, beforeEach } from '@jest/globals';
import request from 'supertest';
import express from 'express';

// Create comprehensive mocks before any imports
const mockSupabaseClient = {
  from: jest.fn(() => mockSupabaseClient),
  select: jest.fn(() => mockSupabaseClient),
  insert: jest.fn(() => mockSupabaseClient),
  update: jest.fn(() => mockSupabaseClient),
  delete: jest.fn(() => mockSupabaseClient),
  eq: jest.fn(() => mockSupabaseClient),
  order: jest.fn(() => mockSupabaseClient),
  single: jest.fn(() => mockSupabaseClient)
};

// Mock Supabase module
jest.unstable_mockModule('@supabase/supabase-js', () => ({
  createClient: jest.fn(() => mockSupabaseClient)
}));

// Mock auth middleware
jest.unstable_mockModule('../server/src/middleware/authMiddleware.js', () => ({
  authenticate: jest.fn((req, res, next) => {
    req.user = { id: 'test-user' };
    next();
  })
}));

// Mock OpenAI
const mockOpenAI = jest.fn();
jest.unstable_mockModule('openai', () => ({
  default: mockOpenAI
}));

// Mock Anthropic
const mockAnthropic = jest.fn();
jest.unstable_mockModule('@anthropic-ai/sdk', () => ({
  default: mockAnthropic
}));

// Mock dotenv
jest.unstable_mockModule('dotenv', () => ({
  config: jest.fn()
}));

// Set up environment variables
process.env.SUPABASE_URL = 'http://localhost:54321';
process.env.SUPABASE_ANON_KEY = 'test-key';

// Create a test app instead of importing the full server
const createTestApp = async () => {
  const app = express();
  app.use(express.json());
  
  // Import routes after mocks are set up
  const llmRoutes = await import('../server/src/routes/llm-configuration-routes.js');
  app.use('/api/llm-configurations', llmRoutes.default);
  
  return app;
};

describe('LLM Configuration API Integration Tests', () => {
  let app;

  beforeEach(async () => {
    jest.clearAllMocks();
    // Reset all mock functions to return themselves for chaining
    Object.keys(mockSupabaseClient).forEach(key => {
      if (typeof mockSupabaseClient[key] === 'function') {
        mockSupabaseClient[key].mockReturnValue(mockSupabaseClient);
      }
    });
    
    app = await createTestApp();
  });

  describe('GET /api/llm-configurations', () => {
    it('should return list of configurations', async () => {
      const mockData = [
        { id: 1, name: 'OpenAI Config', provider: 'OpenAI' },
        { id: 2, name: 'Anthropic Config', provider: 'Anthropic' }
      ];

      mockSupabaseClient.order.mockResolvedValueOnce({
        data: mockData,
        error: null
      });

      const response = await request(app)
        .get('/api/llm-configurations')
        .expect(200);

      expect(response.body).toEqual(mockData);
    });

    it('should handle database errors', async () => {
      const mockError = new Error('Database connection failed');

      mockSupabaseClient.order.mockResolvedValueOnce({
        data: null,
        error: mockError
      });

      const response = await request(app)
        .get('/api/llm-configurations')
        .expect(500);

      expect(response.body).toEqual({ error: mockError.message });
    });
  });

  describe('POST /api/llm-configurations', () => {
    it('should create new configuration', async () => {
      const newConfig = {
        name: 'New Config',
        provider: 'OpenAI',
        model: 'gpt-4',
        api_key: 'test-key-123'
      };

      const mockResponse = { id: 3, ...newConfig };

      mockSupabaseClient.select.mockResolvedValueOnce({
        data: [mockResponse],
        error: null
      });

      const response = await request(app)
        .post('/api/llm-configurations')
        .send(newConfig)
        .expect(201);

      expect(response.body).toEqual(mockResponse);
    });

    it('should handle validation errors', async () => {
      const invalidConfig = {
        name: '', // Invalid: empty name
        provider: 'OpenAI'
        // Missing required fields
      };

      const mockError = new Error('Validation failed');
      mockSupabaseClient.select.mockResolvedValueOnce({
        data: null,
        error: mockError
      });

      const response = await request(app)
        .post('/api/llm-configurations')
        .send(invalidConfig)
        .expect(500);

      expect(response.body).toEqual({ error: mockError.message });
    });
  });

  describe('POST /api/llm-configurations/:id/test', () => {
    it('should test OpenAI configuration successfully', async () => {
      const mockConfig = {
        id: 1,
        provider: 'OpenAI',
        model: 'gpt-4',
        api_key: 'test-key'
      };

      // Mock config lookup
      mockSupabaseClient.single.mockResolvedValueOnce({
        data: mockConfig,
        error: null
      });

      // Mock OpenAI success
      const mockOpenAIInstance = {
        chat: {
          completions: {
            create: jest.fn().mockResolvedValue({
              choices: [{ message: { content: 'Test response' } }]
            })
          }
        }
      };
      mockOpenAI.mockImplementation(() => mockOpenAIInstance);

      // Mock update last_used
      mockSupabaseClient.eq.mockResolvedValueOnce({
        error: null
      });

      const response = await request(app)
        .post('/api/llm-configurations/1/test')
        .expect(200);

      expect(response.body).toEqual({ success: true });
      expect(mockOpenAIInstance.chat.completions.create).toHaveBeenCalled();
    });

    it('should handle configuration not found', async () => {
      mockSupabaseClient.single.mockResolvedValueOnce({
        data: null,
        error: new Error('Configuration not found')
      });

      const response = await request(app)
        .post('/api/llm-configurations/999/test')
        .expect(500);

      expect(response.body).toEqual({
        success: false,
        error: 'Configuration not found',
        details: 'Failed to connect to LLM service'
      });
    });

    it('should handle LLM service connection errors', async () => {
      const mockConfig = {
        id: 1,
        provider: 'OpenAI',
        model: 'gpt-4',
        api_key: 'invalid-key'
      };

      mockSupabaseClient.single.mockResolvedValueOnce({
        data: mockConfig,
        error: null
      });

      // Mock OpenAI client to throw error
      const mockOpenAIInstance = {
        chat: {
          completions: {
            create: jest.fn().mockRejectedValue(new Error('Invalid API key'))
          }
        }
      };
      mockOpenAI.mockImplementation(() => mockOpenAIInstance);

      const response = await request(app)
        .post('/api/llm-configurations/1/test')
        .expect(500);

      expect(response.body).toEqual({
        success: false,
        error: 'Invalid API key',
        details: 'Failed to connect to LLM service'
      });
    });
  });

  describe('GET /api/llm-configurations/:id', () => {
    it('should return single configuration', async () => {
      const mockConfig = { id: 1, name: 'Test Config', provider: 'OpenAI' };

      mockSupabaseClient.single.mockResolvedValueOnce({
        data: mockConfig,
        error: null
      });

      const response = await request(app)
        .get('/api/llm-configurations/1')
        .expect(200);

      expect(response.body).toEqual(mockConfig);
    });

    it('should handle configuration not found', async () => {
      mockSupabaseClient.single.mockResolvedValueOnce({
        data: null,
        error: new Error('Configuration not found')
      });

      const response = await request(app)
        .get('/api/llm-configurations/999')
        .expect(500);

      expect(response.body).toEqual({ error: 'Configuration not found' });
    });
  });

  describe('DELETE /api/llm-configurations/:id', () => {
    it('should delete configuration', async () => {
      mockSupabaseClient.delete.mockResolvedValueOnce({
        error: null
      });

      await request(app)
        .delete('/api/llm-configurations/1')
        .expect(204);
    });

    it('should handle delete errors', async () => {
      const mockError = new Error('Delete failed');
      mockSupabaseClient.delete.mockResolvedValueOnce({
        error: mockError
      });

      const response = await request(app)
        .delete('/api/llm-configurations/1')
        .expect(500);

      expect(response.body).toEqual({ error: mockError.message });
    });
  });
});
