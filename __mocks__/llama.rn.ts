// __mocks__/llama.rn.ts
export const initLlama = jest.fn();
export const releaseAllLlama = jest.fn();

export const mockContext = {
  id: 1,
  completion: jest.fn(),
  stopCompletion: jest.fn(),
  release: jest.fn(),
};
