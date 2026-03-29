# Qwen Chat Mobile App — Design Spec
**Date:** 2026-03-28
**Project:** vibe-coder-ai-mobile

---

## Overview

A React Native / Expo mobile app that runs Qwen2.5-0.5B on-device (no internet required after model download). Users can chat with the model via a simple messenger-style UI with streaming token output.

---

## Architecture

```
App
├── screens/
│   ├── DownloadScreen   — progress bar for first-time model download
│   └── ChatScreen       — main chat interface
├── hooks/
│   ├── useModel         — llama.rn initialization and model state
│   └── useChat          — message list, send, streaming response, stop
└── storage/
    └── modelPath        — AsyncStorage: persists path to downloaded model file
```

### App Flow

1. App launches → checks AsyncStorage for saved model path
2. **No model:** navigate to DownloadScreen → download `.gguf` from HuggingFace → verify SHA-256 → save to `FileSystem.documentDirectory` → store path in AsyncStorage
3. **Model exists:** navigate directly to ChatScreen
4. ChatScreen → `useModel` initializes llama.rn context (shows loading state) → ready for inference
5. User sends message → `llama.completion()` with streaming → tokens buffered and flushed to state every 50ms

---

## TypeScript Interfaces

```ts
type MessageRole = 'user' | 'assistant';

interface Message {
  id: string;
  role: MessageRole;
  content: string;
  isStreaming?: boolean;
}

type ModelStatus = 'loading' | 'ready' | 'error';

interface UseModelReturn {
  status: ModelStatus;
  error: string | null;
  context: LlamaContext | null;
}

interface UseChatReturn {
  messages: Message[];
  isGenerating: boolean;
  sendMessage: (text: string) => Promise<void>;
  stopGeneration: () => void;
}
```

---

## Screens

### DownloadScreen
- Model name and file size displayed (~397MB)
- Progress bar with percentage and MB/s speed
- "Download" button to start
- Before starting: delete any existing partial file at destination path
- After download: verify SHA-256 hash — if mismatch, delete file, show error, allow retry
- AsyncStorage path is written **only after** successful verification
- Error state with retry option

### ChatScreen

**Model loading state (`modelStatus`):**
- `loading` — spinner overlay, TextInput disabled, message: "Loading model..."
- `ready` — normal chat UI
- `error` — error message shown, button to clear stored model path and return to DownloadScreen

**Chat UI:**
- `FlatList` of message bubbles (user → right, Qwen → left)
- `KeyboardAvoidingView` wrapping the screen: `behavior="padding"` on iOS, `behavior="height"` on Android
- During generation: "Qwen is thinking..." shown until first token arrives; then tokens appear progressively
- TextInput and Send button **disabled** while `isGenerating === true`
- Stop button **replaces** Send button while `isGenerating === true`
- Partially generated response is retained in bubble when Stop is pressed (not discarded)

---

## Technical Stack

| Layer | Choice |
|---|---|
| Framework | Expo SDK 52 + Expo Dev Client |
| On-device inference | `llama.rn` |
| File download/storage | `expo-file-system` |
| Persistent storage | `@react-native-async-storage/async-storage` |
| Language | TypeScript |
| Min Android API | 29+ (no explicit storage permission needed for `documentDirectory`) |

**Note:** Expo Go is NOT supported — `llama.rn` requires native modules. Must use Expo Dev Client or bare workflow.

---

## Model

- **Model:** Qwen2.5-0.5B-Instruct
- **Format:** GGUF (Q4_K_M quantization)
- **File:** `qwen2.5-0.5b-instruct-q4_k_m.gguf`
- **Size:** ~397MB
- **Download URL:** `https://huggingface.co/Qwen/Qwen2.5-0.5B-Instruct-GGUF/resolve/main/qwen2.5-0.5b-instruct-q4_k_m.gguf`
- **SHA-256:** to be fetched from HuggingFace model card at build time and hardcoded as a constant
- **System prompt:** `You are a helpful assistant.`
- **Context window:** 2048 tokens

---

## Data Flow

```
User types message
  → useChat.sendMessage(text)
    → append user bubble to messages
    → build prompt: system prompt + sliding window of turns (see below)
    → call llama.completion({ messages, onToken })
      → onToken: accumulate tokens in a ref; flush ref to React state every 50ms
      → store completion stop handle in ref (for stopGeneration)
    → on complete: mark isGenerating=false, swap Stop→Send button
    → on error: mark isGenerating=false, show error in assistant bubble

useChat.stopGeneration()
  → calls llama.rn stop handle (stopCompletion or abort signal per llama.rn API)
  → partially generated content in the bubble is retained
```

### Context Window Truncation Strategy

The system prompt always occupies the first slot. Before each completion, the message history is trimmed from the oldest turns until the estimated token count fits within 2048 tokens. Token count is estimated at ~4 characters per token. The system prompt is never trimmed.

In-session multi-turn memory is preserved within the sliding window. Cross-session history persistence is out of scope.

### Model Initialization Failure

If `useModel` fails to initialize the llama.rn context:
- `modelStatus` set to `error`
- Error message displayed on ChatScreen
- Button offered to clear the stored AsyncStorage path and return to DownloadScreen
- No automatic retry (user initiates re-download)

---

## Out of Scope

- Settings / model configuration UI (temperature, top_p, etc.)
- Cross-session chat history persistence
- Model switching
- Internet-based API fallback
