import type { StoredDesign } from './storage';

export function applyDesignTokens(design: StoredDesign, root: HTMLElement = document.documentElement): void {
  const dark = window.matchMedia('(prefers-color-scheme: dark)').matches;
  for (const token of design.common ?? []) {
    root.style.setProperty(token.name, dark ? token.dark : token.light);
  }
  for (const token of design.tokens) {
    root.style.setProperty(token.name, dark ? token.dark : token.light);
  }
}
