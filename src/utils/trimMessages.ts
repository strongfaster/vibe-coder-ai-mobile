import type { Message } from '../types';

/**
 * Returns a subset of messages that fit within the context window.
 * Trims oldest messages first. Always retains the most recent message.
 * System prompt token cost is subtracted before trimming.
 */
export function trimToContextWindow(
  messages: Message[],
  contextSize: number,
  systemPrompt: string,
  charsPerToken: number
): Message[] {
  const systemTokens = Math.ceil(systemPrompt.length / charsPerToken);
  const budget = contextSize - systemTokens;

  // Walk from newest to oldest, accumulating messages that fit
  const result: Message[] = [];
  let used = 0;

  for (let i = messages.length - 1; i >= 0; i--) {
    const tokens = Math.ceil(messages[i].content.length / charsPerToken);
    if (used + tokens <= budget || result.length === 0) {
      result.unshift(messages[i]);
      used += tokens;
    } else {
      break;
    }
  }

  return result;
}
