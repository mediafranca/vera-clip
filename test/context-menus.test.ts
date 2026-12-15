import { describe, expect, it, vi } from 'vitest';

import { maintainContextMenus, rebuildContextMenus } from '../lib/context-menus';

describe('context menu registration', () => {
  it('rebuilds every menu after clearing stale registrations', async () => {
    const calls: string[] = [];
    const api = {
      removeAll: vi.fn(async () => { calls.push('removeAll'); }),
      create: vi.fn((item: { id: string }) => {
        calls.push(`create:${item.id}`);
        return item.id;
      }),
    };
    const items = [
      { id: 'selection', title: 'Selection', contexts: ['selection'] as const },
      { id: 'article', title: 'Article', contexts: ['page'] as const },
    ];

    await rebuildContextMenus(api as never, items as never);

    expect(calls).toEqual(['removeAll', 'create:selection', 'create:article']);
  });

  it('registers at background startup and after an install event', async () => {
    const removeAll = vi.fn(async () => undefined);
    const create = vi.fn((item: { id: string }) => item.id);
    let installed: (() => void) | undefined;
    const lifecycle = maintainContextMenus(
      { removeAll, create } as never,
      { addListener: (listener: () => void) => { installed = listener; } } as never,
      [{ id: 'article', title: 'Article', contexts: ['page'] }] as never,
    );

    await lifecycle.whenIdle();
    expect(removeAll).toHaveBeenCalledTimes(1);
    expect(create).toHaveBeenCalledTimes(1);

    installed?.();
    await lifecycle.whenIdle();
    expect(removeAll).toHaveBeenCalledTimes(2);
    expect(create).toHaveBeenCalledTimes(2);
  });
});
