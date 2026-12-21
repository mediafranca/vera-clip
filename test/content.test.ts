import { describe, expect, it } from 'vitest';
import { captureMarkdown } from '../lib/content';

describe('captured document structure', () => {
  it('preserves headings, paragraphs, nested lists, quotes, and links', () => {
    const content = captureMarkdown('<h2>Lectura</h2><p>Primer párrafo.</p><p>Segundo <a href="https://example.com">enlace</a>.</p><ul><li>Uno<ul><li>Hijo</li></ul></li><li>Dos</li></ul><blockquote><p>Cita.</p></blockquote>');
    expect(content).toContain('## Lectura\n\nPrimer párrafo.\n\nSegundo [enlace](https://example.com).');
    expect(content).toMatch(/-\s+Uno\n\s+-\s+Hijo\n-\s+Dos/);
    expect(content).toContain('> Cita.');
  });

  it('keeps code together without executing page scripts', () => {
    expect(captureMarkdown('<pre><code>const x = 1;\n\nconst y = 2;</code></pre><script>alert(1)</script>'))
      .toBe('```\nconst x = 1;\n\nconst y = 2;\n```');
  });

  it('preserves table columns, inline formatting, and rows without a heading', () => {
    expect(captureMarkdown('<table><tr><td>A | B</td><td><strong>C</strong></td></tr><tr><td>D</td><td>E</td></tr></table>'))
      .toBe('|  |  |\n| --- | --- |\n| A \\| B | **C** |\n| D | E |');
  });
});
