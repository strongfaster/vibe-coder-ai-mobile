// __tests__/utils/trimMessages.test.ts
import { trimToContextWindow } from '../../src/utils/trimMessages';
import type { Message } from '../../src/types';

const makeMsg = (role: 'user' | 'assistant', content: string, id = '1'): Message =>
  ({ id, role, content });

describe('trimToContextWindow', () => {
  it('returns all messages when they fit', () => {
    const msgs: Message[] = [makeMsg('user', 'hi'), makeMsg('assistant', 'hello')];
    // 2 + 5 = 7 chars, ~2 tokens — well within 2048
    const result = trimToContextWindow(msgs, 2048, 'sys', 4);
    expect(result).toEqual(msgs);
  });

  it('removes oldest messages to fit window', () => {
    // system = 4 chars = 1 token. Context = 4 tokens total → 3 tokens for messages
    // Each message: 4 chars = 1 token. So 3 messages fit max after system.
    const msgs: Message[] = [
      makeMsg('user', 'aaaa', '1'),       // 1 token — oldest, will be trimmed
      makeMsg('assistant', 'aaaa', '2'),  // 1 token
      makeMsg('user', 'aaaa', '3'),       // 1 token
      makeMsg('assistant', 'aaaa', '4'),  // 1 token — newest, will be kept
    ];
    const result = trimToContextWindow(msgs, 4, 'sys_', 4);
    // system uses 1 token → 3 remain → last 3 messages kept
    expect(result).toHaveLength(3);
    expect(result[0].id).toBe('2');
  });

  it('always keeps the most recent message', () => {
    const msgs: Message[] = [makeMsg('user', 'a'.repeat(100), '1')];
    const result = trimToContextWindow(msgs, 1, 'x', 4);
    expect(result).toHaveLength(1);
    expect(result[0].id).toBe('1');
  });
});
