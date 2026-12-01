import { createDraft, confirmDraft, type CaptureKind, type CaptureDraft } from '../lib/domain';
import { deliverLocally, deliverRemotely } from '../lib/delivery';
import {
  discardPreview,
  getLocalDelivery,
  getRemoteDelivery,
  queuePending,
  savePreview,
} from '../lib/storage';

const items: Array<{ id: CaptureKind; title: string; contexts: browser.contextMenus.ContextType[] }> = [
  { id: 'text-selection', title: 'Guardar selección en Vera', contexts: ['selection'] },
  { id: 'page', title: 'Guardar artículo en Vera', contexts: ['page'] },
];

async function prepareCapture(tab: browser.tabs.Tab, kind: CaptureKind): Promise<void> {
  if (!tab.id || !tab.url) throw new Error('active_tab_unavailable');
  const messageType = kind === 'page' ? 'extract-article' : 'extract-selection';
  const extracted = await browser.tabs.sendMessage(tab.id, { type: messageType }) as {
    content?: string;
    title?: string;
    meta?: { canonicalUrl?: string; siteName?: string; language?: string };
    selection?: { exact: string; prefix: string; suffix: string };
  };
  const draft = createDraft({
    kind,
    title: extracted.title || tab.title || tab.url,
    url: tab.url,
    content: extracted.content || '',
    canonicalUrl: extracted.meta?.canonicalUrl,
    siteName: extracted.meta?.siteName,
    language: extracted.meta?.language,
    selection: extracted.selection,
  });
  await savePreview(draft);
  await browser.tabs.sendMessage(tab.id, { type: 'show-preview', draft });
}

async function deliverDraft(draft: CaptureDraft): Promise<{ ok: boolean; message: string }> {
  const confirmed = confirmDraft(draft);
  const local = await getLocalDelivery();
  if (local) {
    try {
      if (await deliverLocally(confirmed, local)) {
        await discardPreview();
        return { ok: true, message: 'Guardado en tu Vera.' };
      }
    } catch { /* Vera directa no disponible */ }
  }
  const remote = await getRemoteDelivery();
  if (remote) {
    try {
      if (await deliverRemotely(confirmed, remote)) {
        await discardPreview();
        return { ok: true, message: 'Guardado mediante Vera Conecta.' };
      }
    } catch { /* Relay tampoco disponible */ }
  }
  await queuePending(confirmed);
  return { ok: false, message: 'Vera no está disponible. La captura quedó pendiente.' };
}

export default defineBackground(() => {
  browser.runtime.onInstalled.addListener(async () => {
    await browser.contextMenus.removeAll();
    for (const item of items) browser.contextMenus.create(item);
  });

  browser.contextMenus.onClicked.addListener(async (info, tab) => {
    if (!tab?.id || !tab.url || !items.some(item => item.id === info.menuItemId)) return;
    await prepareCapture(tab, info.menuItemId as CaptureKind);
  });

  browser.runtime.onMessage.addListener((message) => {
    if (message?.type === 'capture-current') {
      return (async () => {
        const [tab] = await browser.tabs.query({ active: true, currentWindow: true });
        if (!tab) throw new Error('active_tab_unavailable');
        await prepareCapture(tab, message.kind as CaptureKind);
        return { ok: true };
      })();
    }
    if (message?.type === 'deliver-draft') {
      return deliverDraft(message.draft as CaptureDraft);
    }
    if (message?.type === 'discard-draft') {
      return discardPreview().then(() => ({ ok: true }));
    }
  });
});
