import '@testing-library/jest-dom';

// Mock crypto.randomUUID for tests
if (!globalThis.crypto) {
  Object.defineProperty(globalThis, 'crypto', {
    value: {
      randomUUID: () => `${Date.now()}-${Math.random().toString(36).slice(2)}`,
    },
  });
}
