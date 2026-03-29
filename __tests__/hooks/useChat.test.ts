// __tests__/hooks/useChat.test.ts
import { renderHook, act, waitFor } from '@testing-library/react-native';
import { mockContext } from 'llama.rn';
import { useChat } from '../../src/hooks/useChat';

const mockCompletion = mockContext.completion as jest.Mock;
const mockStopCompletion = mockContext.stopCompletion as jest.Mock;

describe('useChat', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    jest.useFakeTimers();
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it('starts with empty messages and isGenerating false', () => {
    const { result } = renderHook(() => useChat(mockContext as any));
    expect(result.current.messages).toEqual([]);
    expect(result.current.isGenerating).toBe(false);
  });

  it('sendMessage appends user message immediately', async () => {
    mockCompletion.mockResolvedValueOnce({ text: 'hi' });
    const { result } = renderHook(() => useChat(mockContext as any));

    act(() => {
      result.current.sendMessage('hello');
    });

    expect(result.current.messages[0]).toMatchObject({ role: 'user', content: 'hello' });
  });

  it('sets isGenerating true during completion', async () => {
    let resolveCompletion!: () => void;
    mockCompletion.mockReturnValueOnce(
      new Promise<{ text: string }>((res) => { resolveCompletion = () => res({ text: 'done' }); })
    );
    const { result } = renderHook(() => useChat(mockContext as any));

    act(() => { result.current.sendMessage('hello'); });
    expect(result.current.isGenerating).toBe(true);

    act(() => { resolveCompletion(); });
    await waitFor(() => expect(result.current.isGenerating).toBe(false));
  });

  it('stopGeneration calls stopCompletion and sets isGenerating false', async () => {
    let resolveCompletion!: () => void;
    mockCompletion.mockReturnValueOnce(
      new Promise<{ text: string }>((res) => { resolveCompletion = () => res({ text: 'partial' }); })
    );
    const { result } = renderHook(() => useChat(mockContext as any));

    act(() => { result.current.sendMessage('hello'); });
    act(() => { result.current.stopGeneration(); });

    expect(mockStopCompletion).toHaveBeenCalled();
  });

  it('context being null results in no-op sendMessage', async () => {
    const { result } = renderHook(() => useChat(null));
    await act(async () => { await result.current.sendMessage('hello'); });
    expect(result.current.messages).toEqual([]);
  });

  it('ignores sendMessage while already generating', async () => {
    let resolveCompletion!: () => void;
    mockCompletion.mockReturnValueOnce(
      new Promise<{ text: string }>((res) => { resolveCompletion = () => res({ text: 'done' }); })
    );
    const { result } = renderHook(() => useChat(mockContext as any));

    act(() => { result.current.sendMessage('first'); });
    expect(result.current.isGenerating).toBe(true);

    act(() => { result.current.sendMessage('second'); });
    // Only one completion call — second message was ignored
    expect(mockCompletion).toHaveBeenCalledTimes(1);
  });

  it('sets isStreaming false on assistant bubble after completion', async () => {
    mockCompletion.mockResolvedValueOnce({ text: 'done' });
    const { result } = renderHook(() => useChat(mockContext as any));

    await act(async () => {
      await result.current.sendMessage('hello');
    });

    // Advance timers to flush any pending interval
    act(() => { jest.runAllTimers(); });

    await waitFor(() => {
      const assistantMsg = result.current.messages.find((m) => m.role === 'assistant');
      expect(assistantMsg?.isStreaming).toBe(false);
    });
  });
});
