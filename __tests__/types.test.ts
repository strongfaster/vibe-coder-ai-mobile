// __tests__/types.test.ts
import type { Message, ModelStatus, MessageRole, RootStackParamList } from '../src/types';

describe('types', () => {
  it('Message shape is satisfied by a valid object', () => {
    const msg: Message = { id: '1', role: 'user', content: 'hello' };
    expect(msg.role).toBe('user');
  });

  it('isStreaming is optional', () => {
    const msg: Message = { id: '2', role: 'assistant', content: 'hi', isStreaming: true };
    expect(msg.isStreaming).toBe(true);
  });

  it('RootStackParamList Chat route requires modelPath', () => {
    const params: RootStackParamList['Chat'] = { modelPath: '/data/model.gguf' };
    expect(params.modelPath).toBe('/data/model.gguf');
  });
});
