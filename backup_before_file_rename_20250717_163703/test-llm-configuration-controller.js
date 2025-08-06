import { jest } from '@jest/globals';
import { describe, it, expect, beforeEach } from '@jest/globals';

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

// Mock Supabase module with proper ES module mocking
jest.unstable_mockModule('@supabase/supabase-js', () => ({
  createClient: jest.fn(() => mockSupabaseClient)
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

// Import the controller after setting up mocks
const {
  listLLMConfigurations,
  createLLMConfiguration,
  testLLMConfiguration
} = await import('../server/src/controllers/llmConfigurationController.js');

describe('LLM Configuration Controller', () => {
  const mockRequest = (params = {}, body = {}, user = { id: 'test-user' }) => ({
    params,
    body,
    user
  });

  const mockResponse = () => {
    const res = {};
    res.status = jest.fn().mockReturnValue(res);
    res.json = jest.fn().mockReturnValue(res);
    res.end = jest.fn();
    return res;
  };

  beforeEach(() => {
    jest.clearAllMocks();
    // Reset all mock functions to return themselves for chaining
    Object.keys(mockSupabaseClient).forEach(key => {
      if (typeof mockSupabaseClient[key] === 'function') {
        mockSupabaseClient[key].mockReturnValue(mockSupabaseClient);
      }
    });
  });

  describe('listLLMConfigurations', () => {
    it('should return list of configurations', async () => {
      const req = mockRequest();
      const res = mockResponse();
      const mockData = [{ id: 1, name: 'Test Config' }];

      // Mock the final method in the chain
      mockSupabaseClient.order.mockResolvedValueOnce({
        data: mockData,
        error: null
      });

      await listLLMConfigurations(req, res);

      expect(res.status).toHaveBeenCalledWith(200);
      expect(res.json).toHaveBeenCalledWith(mockData);
    });

    it('should handle errors', async () => {
      const req = mockRequest();
      const res = mockResponse();
      const mockError = new Error('Database error');

      mockSupabaseClient.order.mockResolvedValueOnce({
        data: null,
        error: mockError
      });

      await listLLMConfigurations(req, res);

      expect(res.status).toHaveBeenCalledWith(500);
      expect(res.json).toHaveBeenCalledWith({ error: mockError.message });
    });
  });

  describe('createLLMConfiguration', () => {
    it('should create new configuration', async () => {
      const req = mockRequest({}, {
        name: 'New Config',
        provider: 'OpenAI',
        model: 'gpt-4',
        api_key: 'test-key'
      });
      const res = mockResponse();
      const mockData = { id: 1, name: 'New Config' };

      mockSupabaseClient.select.mockResolvedValueOnce({
        data: [mockData],
        error: null
      });

      await createLLMConfiguration(req, res);

      expect(res.status).toHaveBeenCalledWith(201);
      expect(res.json).toHaveBeenCalledWith(mockData);
    });

    it('should handle validation errors', async () => {
      const req = mockRequest({}, {
        name: '',
        provider: 'OpenAI'
      });
      const res = mockResponse();
      const mockError = new Error('Validation failed');

      mockSupabaseClient.select.mockResolvedValueOnce({
        data: null,
        error: mockError
      });

      await createLLMConfiguration(req, res);

      expect(res.status).toHaveBeenCalledWith(500);
      expect(res.json).toHaveBeenCalledWith({ error: mockError.message });
    });
  });

  describe('testLLMConfiguration', () => {
    it('should test OpenAI configuration successfully', async () => {
      const req = mockRequest({ id: 1 });
      const res = mockResponse();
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

      // Mock OpenAI client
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

      // Mock update call
      mockSupabaseClient.eq.mockResolvedValueOnce({
        error: null
      });

      await testLLMConfiguration(req, res);

      expect(res.json).toHaveBeenCalledWith({ success: true });
      expect(mockOpenAIInstance.chat.completions.create).toHaveBeenCalled();
    });

    it('should handle configuration not found', async () => {
      const req = mockRequest({ id: 999 });
      const res = mockResponse();

      mockSupabaseClient.single.mockResolvedValueOnce({
        data: null,
        error: new Error('Configuration not found')
      });

      await testLLMConfiguration(req, res);

      expect(res.status).toHaveBeenCalledWith(500);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        error: 'Configuration not found',
        details: 'Failed to connect to LLM service'
      });
    });

    it('should handle LLM service connection errors', async () => {
      const req = mockRequest({ id: 1 });
      const res = mockResponse();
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

      await testLLMConfiguration(req, res);

      expect(res.status).toHaveBeenCalledWith(500);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        error: 'Invalid API key',
        details: 'Failed to connect to LLM service'
      });
    });
  });
});
