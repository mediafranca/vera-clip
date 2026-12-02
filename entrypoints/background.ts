import { createDraft, confirmDraft, type CaptureAction, type CaptureKind, type CaptureDraft } from '../lib/domain';
import { deliverLocally, deliverRemotely, resolveAssets } from '../lib/delivery';
import {
  discardPreview,
  getLocalDelivery,
  getRemoteDelivery,
  queuePending,
  savePreview,
} from '../lib/storage';

const items: Array<{ id: CaptureAction; title: string; contexts: browser.contextMenus.ContextType[] }> = [
  { id: 'selection', title: 'Guardar selección en Vera', contexts: ['selection'] },
  { id: 'article', title: 'Guardar artículo en Vera', contexts: ['page'] },
];

async function prepareCapture(tab: browser.tabs.Tab, action: CaptureAction): Promise<void> {
  if (!tab.id || !tab.url) throw new Error('active_tab_unavailable');
  const messageType = action === 'article' ? 'extract-article' : 'extract-selection';
  const extracted = await browser.tabs.sendMessage(tab.id, { type: messageType }) as {
    content?: string;
    markdown?: string;
    title?: string;
    meta?: { canonicalUrl?: string; siteName?: string; language?: string };
    selection?: { exact: string; prefix: string; suffix: string };
    images?: Array<{ id: string; sourceUrl: string; alternativeText?: string; width?: number; height?: number }>;
  };

  let kind: CaptureKind;
  let content: string;
  if (action === 'article') {
    kind = 'page';
    content = extracted.content || '';
  } else if (extracted.markdown) {
    kind = 'rich-selection';
    content = extracted.markdown;
  } else {
    kind = 'text-selection';
    content = extracted.content || '';
  }

  const draft = createDraft({
    kind,
    title: extracted.title || tab.title || tab.url,
    url: tab.url,
    content,
    canonicalUrl: extracted.meta?.canonicalUrl,
    siteName: extracted.meta?.siteName,
    language: extracted.meta?.language,
    selection: extracted.selection,
    assets: extracted.images,
  });
  await savePreview(draft);
  await browser.tabs.sendMessage(tab.id, { type: 'show-preview', draft });
}

async function deliverDraft(draft: CaptureDraft): Promise<{ ok: boolean; message: string }> {
  const confirmed = confirmDraft(draft);
  const resolved = await resolveAssets(confirmed.assets);
  const local = await getLocalDelivery();
  if (local) {
    try {
      if (await deliverLocally(confirmed, local, resolved)) {
        await discardPreview();
        return { ok: true, message: 'Guardado en tu Vera.' };
      }
    } catch (err) { console.error('[vera-clip] local delivery failed:', err); }
  }
  const remote = await getRemoteDelivery();
  if (remote) {
    try {
      if (await deliverRemotely(confirmed, remote, resolved)) {
        await discardPreview();
        return { ok: true, message: 'Guardado mediante Vera Conecta.' };
      }
    } catch (err) { console.error('[vera-clip] remote delivery failed:', err); }
  }
  await queuePending(confirmed);
  return { ok: false, message: 'Vera no está disponible. La captura quedó pendiente.' };
}

export default defineBackground(() => {
  console.log('[vera-clip] background loaded');

  browser.runtime.onInstalled.addListener(async () => {
    console.log('[vera-clip] onInstalled fired');
    await browser.contextMenus.removeAll();
    for (const item of items) browser.contextMenus.create(item);
  });

  browser.contextMenus.onClicked.addListener(async (info, tab) => {
    console.log('[vera-clip] context menu clicked:', info.menuItemId);
    if (!tab?.id || !tab.url || !items.some(item => item.id === info.menuItemId)) return;
    await prepareCapture(tab, info.menuItemId as CaptureAction);
  });

  browser.runtime.onMessage.addListener((message) => {
    console.log('[vera-clip] message received:', message?.type);
    if (message?.type === 'capture-current') {
      return (async () => {
        const [tab] = await browser.tabs.query({ active: true, currentWindow: true });
        if (!tab) throw new Error('active_tab_unavailable');
        console.log('[vera-clip] preparing capture:', message.kind, tab.url);
        await prepareCapture(tab, message.kind as CaptureAction);
        return { ok: true };
      })();
    }
    if (message?.type === 'deliver-draft') {
      console.log('[vera-clip] delivering draft:', message.draft?.id);
      return deliverDraft(message.draft as CaptureDraft);
    }
    if (message?.type === 'discard-draft') {
      return discardPreview().then(() => ({ ok: true }));
    }
  });
});
