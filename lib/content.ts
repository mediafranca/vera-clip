import TurndownService from 'turndown';

/** Keep block boundaries and list indentation for VERA's document reader. */
export function captureMarkdown(html: string | HTMLElement): string {
  if (typeof html !== 'string') {
    for (const node of html.querySelectorAll('a[href],img[src]')) {
      const attribute = node.tagName === 'A' ? 'href' : 'src';
      try { node.setAttribute(attribute, new URL(node.getAttribute(attribute)!, document.baseURI).href); }
      catch { /* Keep an invalid source URL as it was captured. */ }
    }
  }
  const converter = new TurndownService({ headingStyle: 'atx', bulletListMarker: '-', codeBlockStyle: 'fenced' });
  converter.remove(['script', 'style', 'noscript']);
  converter.addRule('table', {
    filter: 'table',
    replacement(_content, node) {
      const table = node as HTMLTableElement;
      // shortcut: merged cells retain their text; expand spans when exact table geometry is needed.
      const rows = Array.from(table.rows).map((row) => Array.from(row.cells).map((cell) =>
        converter.turndown(cell.innerHTML).replace(/\|/g, '\\|').replace(/\n+/g, '<br>'),
      ));
      const width = Math.max(0, ...rows.map((row) => row.length));
      if (width === 0) return '';
      if (!table.querySelector('th')) rows.unshift(Array<string>(width).fill(''));
      const line = (cells: string[]) => `| ${Array.from({ length: width }, (_, at) => cells[at] ?? '').join(' | ')} |`;
      const caption = converter.turndown(table.querySelector('caption')?.innerHTML ?? '');
      return `\n\n${caption ? `${caption}\n\n` : ''}${[line(rows[0]!), line(Array<string>(width).fill('---')), ...rows.slice(1).map(line)].join('\n')}\n\n`;
    },
  });
  return converter.turndown(html);
}
