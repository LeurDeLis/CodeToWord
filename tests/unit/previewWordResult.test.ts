import { describe, expect, it } from 'vitest';
import { DEFAULT_SETTINGS } from '../../src/shared/settings';
import { buildWordResultFromPreview, normalizeCodeForPreviewCopy } from '../../src/renderer/services/clipboard/previewWordResult';

describe('preview word result', () => {
  it('keeps preview appearance as the source of truth for rich html', () => {
    const settings = {
      ...DEFAULT_SETTINGS,
      appearance: {
        ...DEFAULT_SETTINGS.appearance,
        showLineNumbers: true,
        includeBackground: true,
        includeBorder: true
      },
      copy: {
        ...DEFAULT_SETTINGS.copy,
        includeLineNumbers: false,
        includeBackground: false,
        includeBorder: false
      }
    };

    const result = buildWordResultFromPreview(
      'print("hello")',
      'python',
      settings,
      '<pre><code><span style="color:#0000ff">print</span>(&quot;hello&quot;)</code></pre>'
    );

    expect(result.html).toContain('<table');
    expect(result.html).toContain('background-color');
    expect(result.html).toContain('1px solid');
  });

  it('normalizes tabs and extra empty lines the same way preview copy does', () => {
    const settings = {
      ...DEFAULT_SETTINGS,
      appearance: {
        ...DEFAULT_SETTINGS.appearance,
        convertTabsToSpaces: true,
        tabSize: 2
      },
      copy: {
        ...DEFAULT_SETTINGS.copy,
        preserveEmptyLines: false
      }
    };

    expect(normalizeCodeForPreviewCopy('a\tb\n\n\n\nc', settings)).toBe('a  b\n\nc');
  });
});
