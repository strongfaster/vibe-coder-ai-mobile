import { useEffect, useState } from 'react';
import { initLlama } from 'llama.rn';
import type { LlamaContext } from 'llama.rn';
import { MODEL_CONTEXT_SIZE } from '../constants/model';
import type { ModelStatus } from '../types';

export interface UseModelReturn {
  status: ModelStatus;
  error: string | null;
  context: LlamaContext | null;
}

export function useModel(modelPath: string | null): UseModelReturn {
  const [status, setStatus] = useState<ModelStatus>('loading');
  const [error, setError] = useState<string | null>(null);
  const [context, setContext] = useState<LlamaContext | null>(null);

  useEffect(() => {
    setStatus('loading');
    setError(null);
    setContext(null);

    if (!modelPath) {
      setStatus('error');
      setError('No model path provided');
      return;
    }

    let cancelled = false;
    let loadedCtx: LlamaContext | null = null;

    initLlama({ model: modelPath, n_ctx: MODEL_CONTEXT_SIZE })
      .then((ctx) => {
        if (!cancelled) {
          loadedCtx = ctx;
          setContext(ctx);
          setStatus('ready');
        } else {
          // Component unmounted before init completed — release immediately
          ctx.release();
        }
      })
      .catch((err: Error) => {
        if (!cancelled) {
          setError(err.message);
          setStatus('error');
        }
      });

    return () => {
      cancelled = true;
      if (loadedCtx) {
        loadedCtx.release();
      }
    };
  }, [modelPath]);

  return { status, error, context };
}
