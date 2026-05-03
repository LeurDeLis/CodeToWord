import { describe, expect, it } from 'vitest';
import { isPythonIndentationError, repairPythonIndentationVariants } from '../../src/shared/pythonIndentFixer';

describe('pythonIndentFixer', () => {
  it('detects indentation-related parser errors', () => {
    expect(isPythonIndentationError('error: Failed to parse input.py:3:1: unindent does not match any outer indentation level')).toBe(true);
    expect(isPythonIndentationError('some other parser failure')).toBe(false);
  });

  it('builds repaired indentation variants for common broken Python code', () => {
    const broken = `def fibonacci(n):
    """生成斐波那契数列的前 n 项"""
   fib_sequence = []
  a, b = 0, 1
  for _ in range(n):
   fib_sequence.append(a)
    a, b = b, a + b
    return fib_sequence`;

    const variants = repairPythonIndentationVariants(broken, 4).map((variant) => variant.code);

    expect(variants.some((code) => code.includes('    fib_sequence = []'))).toBe(true);
    expect(variants.some((code) => code.includes('        fib_sequence.append(a)'))).toBe(true);
    expect(variants.some((code) => code.includes('    return fib_sequence'))).toBe(true);
  });
});
