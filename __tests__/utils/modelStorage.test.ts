import AsyncStorage from '@react-native-async-storage/async-storage';
import { getModelPath, setModelPath, clearModelPath } from '../../src/utils/modelStorage';

// @react-native-async-storage/async-storage v2.x ships with an auto-mock.
// jest-expo preset may configure this automatically via moduleNameMapper;
// if not, add to package.json jest config:
// "moduleNameMapper": { "@react-native-async-storage/async-storage": "@react-native-async-storage/async-storage/jest/async-storage-mock" }
jest.mock('@react-native-async-storage/async-storage');

describe('modelStorage', () => {
  beforeEach(() => {
    AsyncStorage.clear();
  });

  it('getModelPath returns null when nothing stored', async () => {
    const path = await getModelPath();
    expect(path).toBeNull();
  });

  it('setModelPath stores and getModelPath retrieves it', async () => {
    await setModelPath('/data/qwen.gguf');
    const path = await getModelPath();
    expect(path).toBe('/data/qwen.gguf');
  });

  it('clearModelPath removes the stored path', async () => {
    await setModelPath('/data/qwen.gguf');
    await clearModelPath();
    const path = await getModelPath();
    expect(path).toBeNull();
  });
});
