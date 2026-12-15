export type ContextMenuDefinition = {
  id: string;
  title: string;
  contexts: browser.contextMenus.ContextType[];
};

type ContextMenusApi = Pick<typeof browser.contextMenus, 'removeAll' | 'create'>;
type InstalledEvent = Pick<typeof browser.runtime.onInstalled, 'addListener'>;

/**
 * Firefox does not guarantee that programmatic menu registrations survive a
 * browser restart. Rebuild them whenever the background context starts, and
 * again after an install/update event.
 */
export async function rebuildContextMenus(
  api: ContextMenusApi,
  items: ContextMenuDefinition[],
): Promise<void> {
  await api.removeAll();
  for (const item of items) api.create(item);
}

export function maintainContextMenus(
  api: ContextMenusApi,
  installed: InstalledEvent,
  items: ContextMenuDefinition[],
): { whenIdle: () => Promise<void> } {
  let queue = Promise.resolve();
  const register = (): Promise<void> => {
    queue = queue.then(() => rebuildContextMenus(api, items));
    return queue;
  };

  void register();
  installed.addListener(() => { void register(); });
  return { whenIdle: () => queue };
}
