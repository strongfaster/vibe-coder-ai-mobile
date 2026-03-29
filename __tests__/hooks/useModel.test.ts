// __tests__/hooks/useModel.test.ts
import { renderHook, waitFor } from '@testing-library/react-native';
import { initLlama, mockContext } from 'llama.rn';
import { useModel } from '../../src/hooks/useModel';

const mockInitLlama = initLlama as jest.Mock;

describe('useModel', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('starts with status loading', () => {
    mockInitLlama.mockResolvedValueOnce(mockContext);
    const { result } = renderHook(() => useModel('/fake/path.gguf'));
    expect(result.current.status).toBe('loading');
  });

  it('transitions to ready after successful init', async () => {
    mockInitLlama.mockResolvedValueOnce(mockContext);
    const { result } = renderHook(() => useModel('/fake/path.gguf'));
    await waitFor(() => expect(result.current.status).toBe('ready'));
    expect(result.current.context).toBe(mockContext);
    expect(result.current.error).toBeNull();
  });

  it('transitions to error if initLlama throws', async () => {
    mockInitLlama.mockRejectedValueOnce(new Error('OOM'));
    const { result } = renderHook(() => useModel('/fake/path.gguf'));
    await waitFor(() => expect(result.current.status).toBe('error'));
    expect(result.current.error).toBe('OOM');
    expect(result.current.context).toBeNull();
  });

  it('does not call initLlama when modelPath is null', async () => {
    const { result } = renderHook(() => useModel(null));
    await waitFor(() => expect(result.current.status).toBe('error'));
    expect(mockInitLlama).not.toHaveBeenCalled();
  });
});
