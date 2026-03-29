// NOTE: Verify MODEL_EXPECTED_SIZE_BYTES against the actual file on HuggingFace
// before shipping. The SHA-256 hash can also be obtained from the HuggingFace
// model card and hardcoded here for strict verification.
export const MODEL_DOWNLOAD_URL =
  'https://huggingface.co/Qwen/Qwen2.5-0.5B-Instruct-GGUF/resolve/main/qwen2.5-0.5b-instruct-q4_k_m.gguf';

export const MODEL_FILENAME = 'qwen2.5-0.5b-instruct-q4_k_m.gguf';

// Approximate file size in bytes (~469MB). Used to validate download completeness.
// Tolerance: ±5MB accepted.
export const MODEL_EXPECTED_SIZE_BYTES = 491400032;
export const MODEL_SIZE_TOLERANCE_BYTES = 5 * 1024 * 1024;

export const MODEL_CONTEXT_SIZE = 2048;

export const SYSTEM_PROMPT = 'You are a helpful assistant.';

// Characters per token estimate — conservative heuristic for context window trimming.
// Note: Qwen2.5 tokenizes non-Latin scripts (e.g., Chinese) into fewer characters
// per token, so this estimate may allow slightly less context for non-Latin input.
export const CHARS_PER_TOKEN = 4;
