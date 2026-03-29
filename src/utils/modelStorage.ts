import AsyncStorage from '@react-native-async-storage/async-storage';

const MODEL_PATH_KEY = '@qwen_chat/model_path';

export async function getModelPath(): Promise<string | null> {
  return AsyncStorage.getItem(MODEL_PATH_KEY);
}

export async function setModelPath(path: string): Promise<void> {
  await AsyncStorage.setItem(MODEL_PATH_KEY, path);
}

export async function clearModelPath(): Promise<void> {
  await AsyncStorage.removeItem(MODEL_PATH_KEY);
}
