import { detectMismatchedLLMProvider, getLLMConfig } from './llm';

describe('LLM provider detection at init', () => {
  const originalEnv = process.env;
  beforeEach(() => {
    process.env = { ...originalEnv };
    delete process.env.LLM_PROVIDER;
    delete process.env.OPENAI_API_KEY;
    delete process.env.TOGETHER_API_KEY;
    delete process.env.LLM_API_URL;
  });
  afterEach(() => {
    process.env = originalEnv;
  });

  test.each([768, 1536])('allows a custom endpoint with %i-dimensional vectors', (dimension) => {
    process.env.LLM_API_URL = 'https://example.com';
    process.env.LLM_MODEL = 'vendor/chat';
    process.env.LLM_EMBEDDING_MODEL = 'vendor/embedding';
    process.env.LLM_API_KEY = 'test-key';
    expect(() => detectMismatchedLLMProvider(dimension)).not.toThrow();
    expect(getLLMConfig()).toMatchObject({
      provider: 'custom',
      url: 'https://example.com',
      chatModel: 'vendor/chat',
      embeddingModel: 'vendor/embedding',
      apiKey: 'test-key',
    });
  });

  test('keeps missing credential hints when no custom endpoint is set', () => {
    expect(() => detectMismatchedLLMProvider(1536)).toThrow('OPENAI_API_KEY');
    expect(() => detectMismatchedLLMProvider(768)).toThrow('TOGETHER_API_KEY');
    expect(() => detectMismatchedLLMProvider(512)).toThrow('LLM_API_URL');
  });

  test('a URL does not override an explicit OpenAI selection', () => {
    process.env.LLM_API_URL = 'https://example.com';
    process.env.LLM_PROVIDER = 'openai';
    expect(() => detectMismatchedLLMProvider(1536)).toThrow('OPENAI_API_KEY');
  });
});
