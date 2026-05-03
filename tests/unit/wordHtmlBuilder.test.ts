import { describe, expect, it } from 'vitest';
import { buildWordHtml } from '../../src/renderer/services/clipboard/wordHtmlBuilder';

describe('buildWordHtml', () => {
  it('escapes code and keeps highlighted spans', () => {
    const result = buildWordHtml({
      code: 'const x = "<tag>";',
      highlightedHtml: '<pre><code><span style="color:#0000ff">const</span> x = &quot;&lt;tag&gt;&quot;;</code></pre>',
      language: 'javascript',
      theme: 'github-light',
      fontFamily: 'Consolas, monospace',
      fontSize: 10.5,
      lineHeight: 1.45,
      showLineNumbers: false,
      includeBackground: true,
      includeBorder: true,
      borderRadius: 6,
      padding: 16,
      tabSize: 4
    });

    expect(result.html).toContain('<!doctype html>');
    expect(result.html).toContain('<!--StartFragment-->');
    expect(result.html).toContain('width="100%"');
    expect(result.html).toContain('line-height:15.23pt');
    expect(result.html).toContain('style="color:#0000ff;mso-style-textfill-fill-color:#0000FF"');
    expect(result.html).toContain('<font color="#0000FF">const</font>');
    expect(result.html).toContain('mso-style-textfill-fill-color:#0000FF');
    expect(result.html).toContain('&lt;tag&gt;');
    expect(result.plainText).toBe('const x = "<tag>";');
  });

  it('uses table layout for line numbers', () => {
    const result = buildWordHtml({
      code: 'a\nb',
      highlightedHtml: '<pre><code>a\nb</code></pre>',
      language: 'plaintext',
      theme: 'github-light',
      fontFamily: 'Consolas, monospace',
      fontSize: 11,
      lineHeight: 1.4,
      showLineNumbers: true,
      includeBackground: true,
      includeBorder: false,
      borderRadius: 0,
      padding: 8,
      tabSize: 4
    });

    expect(result.html).toContain('<table');
    expect(result.html).toContain('<td');
    expect(result.html).toContain('>1</div></td>');
    expect(result.html).toContain('table-layout:fixed');
  });
});
