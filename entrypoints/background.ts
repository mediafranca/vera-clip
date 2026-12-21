import { createDraft, confirmDraft, type CaptureAction, type CaptureKind, type CaptureDraft } from '../lib/domain';
import { CaptureRejected, captureSchemaLocally, captureSchemaRemotely, deliverLocally, deliverRemotely } from '../lib/delivery';
import type { ReferenceMetadata } from '../lib/reference';
import { maintainContextMenus } from '../lib/context-menus';
import {
  discardPreview,
  getLocalDelivery,
  getRemoteDelivery,
  queuePending,
  savePreview,
} from '../lib/storage';

const m = browser.i18n.getMessage;
const items: Array<{ id: CaptureAction; title: string; contexts: browser.contextMenus.ContextType[] }> = [
  { id: 'selection', title: m('contextSelection'), contexts: ['selection'] },
  { id: 'article', title: m('contextArticle'), contexts: ['page'] },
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
    reference?: ReferenceMetadata;
  };

  if (!extracted.reference) throw new Error('reference_metadata_unavailable');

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
    reference: extracted.reference,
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
        return { ok: true, message: m('deliveredLocal') };
      }
    } catch (err) {
      if (err instanceof CaptureRejected) return { ok: false, message: err.message };
      console.error('[vera-clip] local delivery failed:', err);
    }
  }
  const remote = await getRemoteDelivery();
  if (remote) {
    try {
      if (await deliverRemotely(confirmed, remote)) {
        await discardPreview();
        return { ok: true, message: m('deliveredRelay') };
      }
    } catch (err) {
      if (err instanceof CaptureRejected) return { ok: false, message: err.message };
      console.error('[vera-clip] remote delivery failed:', err);
    }
  }
  await queuePending(confirmed);
  return { ok: false, message: m('deliveryQueued') };
}

async function captureSchema() {
  const local = await getLocalDelivery();
  if (local) {
    try { return await captureSchemaLocally(local); }
    catch (err) { console.error('[vera-clip] local capture schema failed:', err); }
  }
  const remote = await getRemoteDelivery();
  if (remote) {
    try { return await captureSchemaRemotely(remote); }
    catch (err) { console.error('[vera-clip] remote capture schema failed:', err); }
  }
  return null;
}

export default defineBackground(() => {
  console.log('[vera-clip] background loaded');

  // Firefox clears extension-created context menus between browser sessions.
  // Registration therefore belongs to every background startup, not only to
  // the one-off installation event.
  maintainContextMenus(browser.contextMenus, browser.runtime.onInstalled, items);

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
    if (message?.type === 'capture-schema') return captureSchema();
    if (message?.type === 'discard-draft') {
      return discardPreview().then(() => ({ ok: true }));
    }
  });
});
