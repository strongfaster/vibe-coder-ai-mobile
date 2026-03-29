// __tests__/screens/DownloadScreen.test.tsx
import React from 'react';
import { render, fireEvent, waitFor, act } from '@testing-library/react-native';
import * as FileSystem from 'expo-file-system/legacy';
import { DownloadScreen } from '../../src/screens/DownloadScreen';
import { setModelPath } from '../../src/utils/modelStorage';

jest.mock('expo-file-system/legacy', () => ({
  documentDirectory: 'file:///data/',
  createDownloadResumable: jest.fn(),
  getInfoAsync: jest.fn(),
  deleteAsync: jest.fn(),
}));
jest.mock('../../src/utils/modelStorage');

const mockNavigation = { replace: jest.fn() };
const mockFileSystem = FileSystem as jest.Mocked<typeof FileSystem>;
const mockSetModelPath = setModelPath as jest.Mock;

describe('DownloadScreen', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders model name and size', () => {
    const { getByText } = render(<DownloadScreen navigation={mockNavigation as any} />);
    expect(getByText(/Qwen2.5-0.5B/i)).toBeTruthy();
    expect(getByText(/397MB/i)).toBeTruthy();
  });

  it('shows Download button initially', () => {
    const { getByText } = render(<DownloadScreen navigation={mockNavigation as any} />);
    expect(getByText(/Download/i)).toBeTruthy();
  });

  it('navigates to Chat after successful download and verification', async () => {
    mockFileSystem.createDownloadResumable.mockReturnValueOnce({
      downloadAsync: jest.fn().mockResolvedValueOnce({ uri: 'file:///data/model.gguf', status: 200 }),
      pauseAsync: jest.fn(),
    } as any);

    mockFileSystem.getInfoAsync
      .mockResolvedValueOnce({ exists: false } as any)           // pre-delete check
      .mockResolvedValueOnce({                                    // post-download size check
        exists: true,
        size: 397 * 1024 * 1024,
      } as any);

    mockFileSystem.deleteAsync.mockResolvedValueOnce(undefined);

    const { getByText } = render(<DownloadScreen navigation={mockNavigation as any} />);
    fireEvent.press(getByText(/Download/i));

    await waitFor(() =>
      expect(mockNavigation.replace).toHaveBeenCalledWith('Chat', { modelPath: expect.any(String) })
    );
    expect(mockSetModelPath).toHaveBeenCalled();
  });

  it('shows error when file size is wrong after download', async () => {
    mockFileSystem.createDownloadResumable.mockReturnValueOnce({
      downloadAsync: jest.fn().mockResolvedValueOnce({ uri: 'file:///data/model.gguf', status: 200 }),
      pauseAsync: jest.fn(),
    } as any);

    mockFileSystem.getInfoAsync
      .mockResolvedValueOnce({ exists: false } as any)
      .mockResolvedValueOnce({ exists: true, size: 1000 } as any); // wrong size

    mockFileSystem.deleteAsync.mockResolvedValue(undefined);

    const { getByText, findByText } = render(<DownloadScreen navigation={mockNavigation as any} />);
    fireEvent.press(getByText(/Download/i));

    await findByText(/corrupt|invalid|error/i);
    expect(mockNavigation.replace).not.toHaveBeenCalled();
  });
});
