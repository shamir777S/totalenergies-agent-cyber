import { MockLanguageModelV2 } from 'ai/test';
import { createOpenAICompatible } from '@ai-sdk/openai-compatible';
import { randomUUID } from 'node:crypto';

export function modelFor(fixture?: unknown, toolCall = false) {
  if ((process.env.AGENT_MODE || 'demo') === 'demo') {
    return new MockLanguageModelV2({
      doGenerate: async () => ({
        content: toolCall
          ? [{ type: 'tool-call', toolCallId: randomUUID(), toolName: 'publierExigence', input: '{}' }]
          : [{ type: 'text', text: JSON.stringify(fixture) }],
        finishReason: toolCall ? 'tool-calls' : 'stop',
        usage: { inputTokens: 0, outputTokens: 0, totalTokens: 0 }, warnings: [],
      }),
    });
  }
  if (!process.env.LLM_BASE_URL || !process.env.LLM_MODEL) throw new Error('Configurer LLM_BASE_URL et LLM_MODEL.');
  const url = new URL(process.env.LLM_BASE_URL);
  if (url.protocol !== 'https:' && !['localhost', '127.0.0.1'].includes(url.hostname)) {
    throw new Error('Le fournisseur distant doit être accessible en HTTPS.');
  }
  const provider = createOpenAICompatible({
    name: 'fournisseur-approuve', baseURL: url.toString(), apiKey: process.env.LLM_API_KEY,
    supportsStructuredOutputs: true,
  });
  return provider.chatModel(process.env.LLM_MODEL);
}
