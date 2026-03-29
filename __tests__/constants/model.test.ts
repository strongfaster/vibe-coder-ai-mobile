import { MODEL_DOWNLOAD_URL, MODEL_FILENAME, MODEL_CONTEXT_SIZE, SYSTEM_PROMPT, MODEL_EXPECTED_SIZE_BYTES, MODEL_SIZE_TOLERANCE_BYTES, CHARS_PER_TOKEN } from '../../src/constants/model';

describe('model constants', () => {
  it('download URL is a valid HuggingFace URL', () => {
    expect(MODEL_DOWNLOAD_URL).toContain('huggingface.co');
    expect(MODEL_DOWNLOAD_URL).toContain('.gguf');
  });

  it('filename ends with .gguf', () => {
    expect(MODEL_FILENAME).toMatch(/\.gguf$/);
  });

  it('context size is 2048', () => {
    expect(MODEL_CONTEXT_SIZE).toBe(2048);
  });

  it('system prompt is non-empty string', () => {
    expect(typeof SYSTEM_PROMPT).toBe('string');
    expect(SYSTEM_PROMPT.length).toBeGreaterThan(0);
  });

  it('expected size is approximately 397MB', () => {
    const mb = MODEL_EXPECTED_SIZE_BYTES / (1024 * 1024);
    expect(mb).toBeGreaterThan(350);
    expect(mb).toBeLessThan(450);
  });

  it('size tolerance is 5MB', () => {
    const mb = MODEL_SIZE_TOLERANCE_BYTES / (1024 * 1024);
    expect(mb).toBe(5);
  });

  it('chars per token is 4', () => {
    expect(CHARS_PER_TOKEN).toBe(4);
  });
});
