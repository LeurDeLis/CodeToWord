import { describe, expect, it } from 'vitest';
import { detectLanguageByContent, detectLanguageByFilename, normalizeLanguage } from '../../src/renderer/services/languageDetect';

describe('language detection', () => {
  it('detects by extension', () => {
    expect(detectLanguageByFilename('main.cpp')).toBe('cpp');
    expect(detectLanguageByFilename('script.sh')).toBe('bash');
    expect(detectLanguageByFilename('README.md')).toBe('markdown');
  });

  it('detects by shebang and content', () => {
    expect(detectLanguageByContent('#!/usr/bin/env python\nprint("hi")')).toBe('python');
    expect(detectLanguageByContent('#!/bin/bash\necho "$HOME"')).toBe('bash');
    expect(detectLanguageByContent('const x = () => 1;')).toBe('javascript');
  });

  it('normalizes aliases', () => {
    expect(normalizeLanguage('C++')).toBe('cpp');
    expect(normalizeLanguage('py')).toBe('python');
  });
});
