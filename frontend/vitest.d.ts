/// <reference types="vitest" />
import '@testing-library/jest-dom';

declare module 'vitest' {
  interface Assertion<T = any> extends CustomMatchers<T> {}
  interface AsymmetricMatchersContaining extends CustomMatchers {}
}

interface CustomMatchers<R = any> {
  toBeInTheDocument(): R;
  toHaveClass(className: string): R;
  toHaveAttribute(name: string, value?: string): R;
  toBeDisabled(): R;
}
