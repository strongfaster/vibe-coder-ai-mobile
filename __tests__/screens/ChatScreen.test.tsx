// __tests__/screens/ChatScreen.test.tsx
import React from 'react';
import { render, fireEvent, waitFor } from '@testing-library/react-native';
import { initLlama, mockContext } from 'llama.rn';
import { ChatScreen } from '../../src/screens/ChatScreen';
import { clearModelPath } from '../../src/utils/modelStorage';

jest.mock('llama.rn');
jest.mock('../../src/utils/modelStorage');
jest.mock('react-native-safe-area-context', () => ({
  SafeAreaView: ({ children }: any) => children,
}));

const mockInitLlama = initLlama as jest.Mock;
const mockClearModelPath = clearModelPath as jest.Mock;
const mockNavigation = { replace: jest.fn() };
const FAKE_PATH = 'file:///data/model.gguf';

describe('ChatScreen', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('shows loading indicator while model initializes', () => {
    mockInitLlama.mockReturnValueOnce(new Promise(() => {})); // never resolves
    const { getByText } = render(
      <ChatScreen route={{ params: { modelPath: FAKE_PATH } } as any} navigation={mockNavigation as any} />
    );
    expect(getByText(/Loading model/i)).toBeTruthy();
  });

  it('shows error state and clear-model button on init failure', async () => {
    mockInitLlama.mockRejectedValueOnce(new Error('OOM'));
    const { findByText } = render(
      <ChatScreen route={{ params: { modelPath: FAKE_PATH } } as any} navigation={mockNavigation as any} />
    );
    await findByText(/OOM/i);
    const retryBtn = await findByText(/re-download/i);
    expect(retryBtn).toBeTruthy();
  });

  it('clears model path and navigates to Download on re-download press', async () => {
    mockInitLlama.mockRejectedValueOnce(new Error('fail'));
    mockClearModelPath.mockResolvedValueOnce(undefined);
    const { findByText } = render(
      <ChatScreen route={{ params: { modelPath: FAKE_PATH } } as any} navigation={mockNavigation as any} />
    );
    const btn = await findByText(/re-download/i);
    fireEvent.press(btn);
    await waitFor(() => expect(mockNavigation.replace).toHaveBeenCalledWith('Download'));
    expect(mockClearModelPath).toHaveBeenCalled();
  });

  it('renders chat input when model is ready', async () => {
    mockInitLlama.mockResolvedValueOnce(mockContext);
    const { findByPlaceholderText } = render(
      <ChatScreen route={{ params: { modelPath: FAKE_PATH } } as any} navigation={mockNavigation as any} />
    );
    await findByPlaceholderText(/Message/i);
  });

  it('disables send when input is empty', async () => {
    mockInitLlama.mockResolvedValueOnce(mockContext);
    const { findByText } = render(
      <ChatScreen route={{ params: { modelPath: FAKE_PATH } } as any} navigation={mockNavigation as any} />
    );
    const sendBtn = await findByText(/Send/i);
    fireEvent.press(sendBtn);
    // No message should appear
    expect((mockContext.completion as jest.Mock)).not.toHaveBeenCalled();
  });

  it('shows loading overlay with disabled input during model load', () => {
    mockInitLlama.mockReturnValueOnce(new Promise(() => {})); // never resolves
    const { getByText, getByPlaceholderText } = render(
      <ChatScreen route={{ params: { modelPath: FAKE_PATH } } as any} navigation={mockNavigation as any} />
    );
    expect(getByText(/Loading model/i)).toBeTruthy();
    const input = getByPlaceholderText(/Message/i);
    expect(input.props.editable).toBe(false);
  });

  it('shows Stop button during generation', async () => {
    mockInitLlama.mockResolvedValueOnce(mockContext);
    const mockCompletion = mockContext.completion as jest.Mock;
    mockCompletion.mockReturnValueOnce(new Promise(() => {})); // never resolves

    const { findByPlaceholderText, findByText, queryByText } = render(
      <ChatScreen route={{ params: { modelPath: FAKE_PATH } } as any} navigation={mockNavigation as any} />
    );

    const input = await findByPlaceholderText(/Message/i);
    fireEvent.changeText(input, 'hello');
    const sendBtn = await findByText(/Send/i);
    fireEvent.press(sendBtn);

    await findByText(/Stop/i);
    expect(queryByText(/^Send$/i)).toBeNull();
  });
});
