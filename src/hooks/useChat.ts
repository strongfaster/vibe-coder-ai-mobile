import { useState, useRef, useCallback } from 'react';
import type { LlamaContext } from 'llama.rn';
import type { Message } from '../types';
import { trimToContextWindow } from '../utils/trimMessages';
import { SYSTEM_PROMPT, MODEL_CONTEXT_SIZE, CHARS_PER_TOKEN } from '../constants/model';

// Flush streaming tokens to React state every 50ms to avoid per-token re-renders
const FLUSH_INTERVAL_MS = 50;

export interface UseChatReturn {
  messages: Message[];
  isGenerating: boolean;
  sendMessage: (text: string) => Promise<void>;
  stopGeneration: () => void;
}

export function useChat(context: LlamaContext | null): UseChatReturn {
  const [messages, setMessages] = useState<Message[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);
  const tokenBufferRef = useRef('');
  const flushIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const assistantIdRef = useRef<string | null>(null);

  const stopGeneration = useCallback(() => {
    if (context) context.stopCompletion();
  }, [context]);

  const sendMessage = useCallback(async (text: string) => {
    if (!context || isGenerating) return;

    const userMessage: Message = { id: Date.now().toString(), role: 'user', content: text };
    const assistantId = (Date.now() + 1).toString();
    assistantIdRef.current = assistantId;

    setMessages((prev) => [
      ...prev,
      userMessage,
      { id: assistantId, role: 'assistant', content: '', isStreaming: true },
    ]);
    setIsGenerating(true);

    // Flush buffered tokens to state at interval
    tokenBufferRef.current = '';
    flushIntervalRef.current = setInterval(() => {
      const buffered = tokenBufferRef.current;
      if (buffered) {
        tokenBufferRef.current = '';
        setMessages((prev) =>
          prev.map((m) =>
            m.id === assistantIdRef.current
              ? { ...m, content: m.content + buffered }
              : m
          )
        );
      }
    }, FLUSH_INTERVAL_MS);

    const windowedMessages = trimToContextWindow(
      [...messages, userMessage],
      MODEL_CONTEXT_SIZE,
      SYSTEM_PROMPT,
      CHARS_PER_TOKEN
    );

    const prompt = [
      { role: 'system', content: SYSTEM_PROMPT },
      ...windowedMessages.map((m) => ({ role: m.role, content: m.content })),
    ];

    try {
      await context.completion(
        { messages: prompt },
        (data: { token: string }) => {
          tokenBufferRef.current += data.token;
        }
      );
    } catch {
      // Stopped by user or error — partial content is already in state, retain it
    } finally {
      if (flushIntervalRef.current) {
        clearInterval(flushIntervalRef.current);
        flushIntervalRef.current = null;
      }
      // Flush any remaining buffered tokens
      const remaining = tokenBufferRef.current;
      if (remaining) {
        setMessages((prev) =>
          prev.map((m) =>
            m.id === assistantIdRef.current
              ? { ...m, content: m.content + remaining, isStreaming: false }
              : m
          )
        );
      } else {
        setMessages((prev) =>
          prev.map((m) =>
            m.id === assistantIdRef.current ? { ...m, isStreaming: false } : m
          )
        );
      }
      tokenBufferRef.current = '';
      setIsGenerating(false);
    }
  }, [context, isGenerating, messages]);

  return { messages, isGenerating, sendMessage, stopGeneration };
}
