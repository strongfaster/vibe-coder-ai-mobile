export type MessageRole = 'user' | 'assistant';

export interface Message {
  id: string;
  role: MessageRole;
  content: string;
  isStreaming?: boolean;
}

export type ModelStatus = 'loading' | 'ready' | 'error';

export type RootStackParamList = {
  Download: undefined;
  Chat: { modelPath: string };
};
